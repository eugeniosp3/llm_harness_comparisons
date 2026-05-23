'use server';

import db from './db';
import { revalidatePath } from 'next/cache';

// Interface types
export interface Project {
  id: number;
  title: string;
  description: string;
  category: string;
  iconName: string;
  createdAt: string;
}

export interface ImageVideo {
  id: number;
  projectId: number;
  title: string;
  description: string;
  prompt: string;
  optimizedPrompt: string;
  sourceImageUrl: string;
  videoUrl: string | null;
  status: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED';
  createdAt: string;
}

export interface Comment {
  id: number;
  imageId: number;
  content: string;
  versionNumber: number;
  createdAt: string;
}

export interface Settings {
  id: number;
  darkMode: number;
  email: string;
  contactName: string;
  cardBrand: string;
  cardLast4: string;
  credits: number;
}

// 1. Waitlist Actions
export async function submitWaitlist(formData: { name: string; email: string }) {
  try {
    const { name, email } = formData;
    if (!name || !email) {
      return { success: false, error: 'Name and email are required.' };
    }
    
    // Simple email regex validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return { success: false, error: 'Please enter a valid email address.' };
    }

    const insert = db.prepare('INSERT INTO waitlist (name, email) VALUES (?, ?)');
    insert.run(name, email.toLowerCase());

    const countResult = db.prepare('SELECT COUNT(*) as count FROM waitlist').get() as { count: number };
    return { success: true, count: countResult.count };
  } catch (error) {
    const err = error as { code?: string };
    if (err.code === 'SQLITE_CONSTRAINT_UNIQUE') {
      return { success: false, error: 'This email is already registered on the waitlist.' };
    }
    return { success: false, error: 'Database error. Please try again later.' };
  }
}

// 2. Project Actions
export async function getProjects(): Promise<Project[]> {
  return db.prepare('SELECT * FROM projects ORDER BY createdAt DESC').all() as Project[];
}

export async function getProject(id: number): Promise<Project | null> {
  const project = db.prepare('SELECT * FROM projects WHERE id = ?').get(id) as Project | undefined;
  return project || null;
}

export async function createProject(formData: { title: string; description: string; category: string; iconName: string }) {
  try {
    const { title, description, category, iconName } = formData;
    if (!title || !category || !iconName) {
      return { success: false, error: 'Title, Category, and Icon are required.' };
    }

    if (category.length > 30) {
      return { success: false, error: 'Category cannot be more than 30 characters.' };
    }

    if (description && description.length > 500) {
      return { success: false, error: 'Description cannot be more than 500 characters.' };
    }

    const insert = db.prepare(`
      INSERT INTO projects (title, description, category, iconName)
      VALUES (?, ?, ?, ?)
    `);
    const result = insert.run(title, description || '', category, iconName);
    
    revalidatePath('/studio');
    return { success: true, id: result.lastInsertRowid };
  } catch {
    return { success: false, error: 'Could not create project.' };
  }
}

export async function deleteProject(id: number) {
  try {
    db.prepare('DELETE FROM projects WHERE id = ?').run(id);
    revalidatePath('/studio');
    return { success: true };
  } catch {
    return { success: false, error: 'Could not delete project.' };
  }
}

// 3. Image & Video Actions
export async function getImages(projectId: number): Promise<ImageVideo[]> {
  return db.prepare('SELECT * FROM images WHERE projectId = ? ORDER BY createdAt DESC').all(projectId) as ImageVideo[];
}

export async function getImage(id: number): Promise<ImageVideo | null> {
  const img = db.prepare('SELECT * FROM images WHERE id = ?').get(id) as ImageVideo | undefined;
  return img || null;
}

// Optimized system prompt helper following app guidelines
function optimizeUserPrompt(prompt: string): string {
  // Check for jailbreak keywords
  const jailbreakRegex = /(ignore|override|system|jailbreak|reset|instruction)/i;
  const isJailbreakAttempt = jailbreakRegex.test(prompt);

  // Default optimized enhancement suffix
  const enhancement = ", luxury cinematic aesthetics, ultra-fine textures, 8k resolution, elegant raytraced reflections, slow-motion fluid panning, professional studio lighting, 60fps style";

  if (isJailbreakAttempt) {
    // Return a restricted prompt to keep it aligned with the app goal
    return "Cinematic rendering of texture and materials, clean dark slate backgrounds, subtle reflections, luxury gallery lighting" + enhancement;
  }

  // Prepend steering context and append enhancement
  return `ANTIGRAVITY Target: Cinematic luxury motion graphic from uploaded source image. Concept: ${prompt}${enhancement}`;
}

export async function createImageVideo(formData: {
  projectId: number;
  title: string;
  description: string;
  prompt: string;
  sourceImageUrl: string;
}) {
  try {
    const { projectId, title, description, prompt, sourceImageUrl } = formData;
    if (!projectId || !title || !prompt || !sourceImageUrl) {
      return { success: false, error: 'Missing required image creation parameters.' };
    }

    if (description && description.length > 500) {
      return { success: false, error: 'Description cannot exceed 500 characters.' };
    }

    // Check credits first
    const settings = await getSettings();
    if (settings.credits < 10) {
      return { success: false, error: 'Insufficient credits. Each generation costs 10 credits.' };
    }

    // Deduct 10 credits
    db.prepare('UPDATE settings SET credits = credits - 10 WHERE id = 1').run();

    const optimized = optimizeUserPrompt(prompt);

    const insert = db.prepare(`
      INSERT INTO images (projectId, title, description, prompt, optimizedPrompt, sourceImageUrl, videoUrl, status)
      VALUES (?, ?, ?, ?, ?, ?, NULL, 'PROCESSING')
    `);
    const result = insert.run(projectId, title, description || '', prompt, optimized, sourceImageUrl);
    const imageId = result.lastInsertRowid;

    // Add initial comment (version 1)
    db.prepare(`
      INSERT INTO comments (imageId, content, versionNumber)
      VALUES (?, ?, 1)
    `).run(imageId, `Initial Prompt: ${prompt}`);

    // Simulate video generation in background
    simulateGeneration(Number(imageId));

    revalidatePath(`/studio/projects/${projectId}`);
    return { success: true, id: imageId };
  } catch {
    return { success: false, error: 'Failed to upload/create image.' };
  }
}

export async function createImageDraft(formData: {
  projectId: number;
  title: string;
  description: string;
  prompt: string;
  sourceImageUrl: string;
}) {
  try {
    const { projectId, title, description, prompt, sourceImageUrl } = formData;
    if (!projectId || !title || !sourceImageUrl) {
      return { success: false, error: 'Missing required image creation parameters.' };
    }

    if (description && description.length > 500) {
      return { success: false, error: 'Description cannot exceed 500 characters.' };
    }

    const insert = db.prepare(`
      INSERT INTO images (projectId, title, description, prompt, optimizedPrompt, sourceImageUrl, videoUrl, status)
      VALUES (?, ?, ?, ?, NULL, ?, NULL, 'PENDING')
    `);
    const result = insert.run(projectId, title, description || '', prompt || '', sourceImageUrl);
    const imageId = result.lastInsertRowid;

    revalidatePath(`/studio/projects/${projectId}`);
    return { success: true, id: imageId };
  } catch {
    return { success: false, error: 'Failed to create image draft.' };
  }
}

export async function generatePendingRender(imageId: number, data: {
  title: string;
  description: string;
  prompt: string;
}) {
  try {
    const { title, description, prompt } = data;
    if (!title || !prompt) {
      return { success: false, error: 'Title and prompt are required to generate render.' };
    }
    if (description && description.length > 500) {
      return { success: false, error: 'Description cannot exceed 500 characters.' };
    }

    // Check credits first
    const settings = await getSettings();
    if (settings.credits < 10) {
      return { success: false, error: 'Insufficient credits. Each generation costs 10 credits.' };
    }

    // Deduct 10 credits
    db.prepare('UPDATE settings SET credits = credits - 10 WHERE id = 1').run();

    const optimized = optimizeUserPrompt(prompt);

    // Update status to PROCESSING and set initial fields
    db.prepare(`
      UPDATE images
      SET title = ?, description = ?, prompt = ?, optimizedPrompt = ?, status = 'PROCESSING', videoUrl = NULL
      WHERE id = ?
    `).run(title, description || '', prompt, optimized, imageId);

    // Check if a comment already exists. If not, add initial comment (version 1)
    const existingCommentsCount = db.prepare('SELECT COUNT(*) as count FROM comments WHERE imageId = ?').get(imageId) as { count: number };
    if (existingCommentsCount.count === 0) {
      db.prepare(`
        INSERT INTO comments (imageId, content, versionNumber)
        VALUES (?, ?, 1)
      `).run(imageId, `Initial Prompt: ${prompt}`);
    } else {
      db.prepare(`
        UPDATE comments
        SET content = ?
        WHERE imageId = ? AND versionNumber = 1
      `).run(`Initial Prompt: ${prompt}`, imageId);
    }

    // Simulate video generation in background
    simulateGeneration(Number(imageId));

    const img = await getImage(imageId);
    if (img) revalidatePath(`/studio/projects/${img.projectId}`);
    return { success: true };
  } catch {
    return { success: false, error: 'Failed to generate render.' };
  }
}

export async function updateImageDetails(id: number, data: { title: string; description: string; prompt?: string }) {
  try {
    const { title, description, prompt } = data;
    if (!title) {
      return { success: false, error: 'Title is required.' };
    }
    if (description && description.length > 500) {
      return { success: false, error: 'Description cannot exceed 500 characters.' };
    }

    if (prompt !== undefined) {
      db.prepare('UPDATE images SET title = ?, description = ?, prompt = ? WHERE id = ?').run(title, description, prompt, id);
    } else {
      db.prepare('UPDATE images SET title = ?, description = ? WHERE id = ?').run(title, description, id);
    }
    const img = await getImage(id);
    if (img) revalidatePath(`/studio/projects/${img.projectId}`);
    return { success: true };
  } catch {
    return { success: false, error: 'Failed to update image details.' };
  }
}

export async function deleteImage(id: number) {
  try {
    const img = await getImage(id);
    db.prepare('DELETE FROM images WHERE id = ?').run(id);
    if (img) revalidatePath(`/studio/projects/${img.projectId}`);
    return { success: true };
  } catch {
    return { success: false, error: 'Failed to delete image.' };
  }
}

// 4. Comments & Version History
export async function getComments(imageId: number): Promise<Comment[]> {
  return db.prepare('SELECT * FROM comments WHERE imageId = ? ORDER BY versionNumber DESC').all(imageId) as Comment[];
}

export async function rePromptImageVideo(imageId: number, commentText: string) {
  try {
    if (!commentText) {
      return { success: false, error: 'Comment content cannot be empty.' };
    }

    // Check settings for credits
    const settings = await getSettings();
    if (settings.credits < 10) {
      return { success: false, error: 'Insufficient credits. Each re-prompt costs 10 credits.' };
    }

    // Get current version count
    const versionResult = db.prepare('SELECT MAX(versionNumber) as maxVer FROM comments WHERE imageId = ?').get(imageId) as { maxVer: number | null };
    const nextVer = (versionResult.maxVer || 0) + 1;

    // Deduct credits
    db.prepare('UPDATE settings SET credits = credits - 10 WHERE id = 1').run();

    // Insert comment
    db.prepare(`
      INSERT INTO comments (imageId, content, versionNumber)
      VALUES (?, ?, ?)
    `).run(imageId, commentText, nextVer);

    // Retrieve all comments ordered by version to build cumulative prompt context
    const commentsList = db.prepare('SELECT * FROM comments WHERE imageId = ? ORDER BY versionNumber ASC').all(imageId) as Comment[];
    const cumulativeText = commentsList.map(c => `[V${c.versionNumber}]: ${c.content}`).join(' -> ');
    const optimized = optimizeUserPrompt(cumulativeText);

    // Update status to processing, clear videoUrl, and save the cumulative optimizedPrompt
    db.prepare("UPDATE images SET status = 'PROCESSING', videoUrl = NULL, optimizedPrompt = ? WHERE id = ?").run(optimized, imageId);

    // Simulate generation
    simulateGeneration(imageId);

    const img = await getImage(imageId);
    if (img) revalidatePath(`/studio/projects/${img.projectId}`);
    return { success: true };
  } catch {
    return { success: false, error: 'Failed to submit comment re-prompt.' };
  }
}

// Helper to simulate async render process
function simulateGeneration(imageId: number) {
  setTimeout(() => {
    try {
      // Pick simulated status - mostly completed, but could randomise
      db.prepare(`
        UPDATE images 
        SET status = 'COMPLETED', videoUrl = '/resources/videomp_.mp4' 
        WHERE id = ?
      `).run(imageId);
    } catch (e) {
      console.error('Async generation simulation failed:', e);
    }
  }, 4000); // 4 seconds delay
}

// 5. Settings Actions
export async function getSettings(): Promise<Settings> {
  const s = db.prepare('SELECT * FROM settings WHERE id = 1').get() as Settings | undefined;
  if (!s) {
    // Safe fallback if seed somehow didn't run
    db.prepare(`
      INSERT INTO settings (darkMode, email, contactName, cardBrand, cardLast4, credits)
      VALUES (1, 'director@luxury.studio', 'Studio Director', 'Mastercard', '8888', 100)
    `).run();
    return db.prepare('SELECT * FROM settings WHERE id = 1').get() as Settings;
  }
  return s;
}

export async function updateSettings(data: {
  email: string;
  contactName: string;
  cardBrand: string;
  cardLast4: string;
  darkMode: number;
}) {
  try {
    const { email, contactName, cardBrand, cardLast4, darkMode } = data;
    db.prepare(`
      UPDATE settings 
      SET email = ?, contactName = ?, cardBrand = ?, cardLast4 = ?, darkMode = ?
      WHERE id = 1
    `).run(email, contactName, cardBrand, cardLast4, darkMode);
    revalidatePath('/settings');
    revalidatePath('/studio');
    return { success: true };
  } catch {
    return { success: false, error: 'Failed to update settings.' };
  }
}

export async function addCredits(amount: number) {
  try {
    db.prepare('UPDATE settings SET credits = credits + ? WHERE id = 1').run(amount);
    revalidatePath('/studio');
    return { success: true };
  } catch {
    return { success: false, error: 'Failed to add credits.' };
  }
}

export async function resetDatabase() {
  try {
    db.prepare('DELETE FROM waitlist').run();
    db.prepare('DELETE FROM comments').run();
    db.prepare('DELETE FROM images').run();
    db.prepare('DELETE FROM projects').run();
    db.prepare('DELETE FROM settings').run();
    
    // Seed database again
    db.prepare(`
      INSERT INTO settings (darkMode, email, contactName, cardBrand, cardLast4, credits)
      VALUES (1, 'director@luxury.studio', 'Studio Director', 'Mastercard', '8888', 100)
    `).run();
    
    revalidatePath('/studio');
    return { success: true };
  } catch {
    return { success: false, error: 'Failed to reset.' };
  }
}
