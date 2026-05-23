import Database from 'better-sqlite3';
import path from 'path';

const dbPath = path.resolve(process.cwd(), process.env.DATABASE_PATH || 'local.db');
const db = new Database(dbPath, { timeout: 20000 });

// Enable WAL mode for concurrency performance
db.pragma('journal_mode = WAL');

// Seed default settings and mock projects/images if table is empty
const seedDatabase = () => {
  // 1. Seed Settings
  const settingsCount = db.prepare('SELECT COUNT(*) as count FROM settings').get() as { count: number };
  if (settingsCount.count === 0) {
    db.prepare(`
      INSERT INTO settings (darkMode, email, contactName, cardBrand, cardLast4, credits)
      VALUES (1, 'director@luxury.studio', 'Studio Director', 'Mastercard', '8888', 100)
    `).run();
  }

  // 2. Seed Projects
  const projectsCount = db.prepare('SELECT COUNT(*) as count FROM projects').get() as { count: number };
  if (projectsCount.count === 0) {
    // Project 1
    const p1 = db.prepare(`
      INSERT INTO projects (title, description, category, iconName)
      VALUES ('Luxury Aesthetics', 'Automated content calendar for luxury goods and styles.', 'Luxury Branding', 'Sparkles')
    `).run();
    const p1Id = p1.lastInsertRowid;

    // Image 1
    const img1 = db.prepare(`
      INSERT INTO images (projectId, title, description, prompt, optimizedPrompt, sourceImageUrl, videoUrl, status)
      VALUES (?, 'Rose Gold Watch Detail', 'Close-up of a high-end luxury watch casing showing reflections.', 
              'Close-up of a luxury watch face, cinematic gold metallic reflections, slow panning movement, depth of field.',
              'System Optimized Prompt: Close-up of a luxury watch face, cinematic gold metallic reflections, slow panning movement, depth of field, 8k resolution, highly detailed, photorealistic render.',
              '/resources/watch.png', '/resources/videomp_.mp4', 'COMPLETED')
    `).run(p1Id);
    const img1Id = img1.lastInsertRowid;

    // Seed initial comment (first comment is always the initial prompt)
    db.prepare(`
      INSERT INTO comments (imageId, content, versionNumber)
      VALUES (?, 'Initial prompt: Close-up of a luxury watch face, cinematic gold metallic reflections, slow panning movement, depth of field.', 1)
    `).run(img1Id);

    // Image 2
    const img2 = db.prepare(`
      INSERT INTO images (projectId, title, description, prompt, optimizedPrompt, sourceImageUrl, videoUrl, status)
      VALUES (?, 'Fitted Linen Shirt', 'Sleek charcoal gray linen shirt texture in soft lighting.',
              'Soft panning macro shot of a dark charcoal gray linen fabric, minimalist aesthetic, gentle movement.',
              'System Optimized Prompt: Soft panning macro shot of a dark charcoal gray linen fabric, minimalist aesthetic, gentle movement, cinematic studio lighting.',
              '/resources/shirt.png', NULL, 'PENDING')
    `).run(p1Id);
    const img2Id = img2.lastInsertRowid;

    db.prepare(`
      INSERT INTO comments (imageId, content, versionNumber)
      VALUES (?, 'Initial prompt: Soft panning macro shot of a dark charcoal gray linen fabric, minimalist aesthetic, gentle movement.', 1)
    `).run(img2Id);

    // Project 2
    const p2 = db.prepare(`
      INSERT INTO projects (title, description, category, iconName)
      VALUES ('Personal Identity Video', 'Abstract identity animations from profile photos.', 'Personal Branding', 'User')
    `).run();
    const p2Id = p2.lastInsertRowid;

    // Image 3
    const img3 = db.prepare(`
      INSERT INTO images (projectId, title, description, prompt, optimizedPrompt, sourceImageUrl, videoUrl, status)
      VALUES (?, 'Modern Portrait', 'Minimal portrait showing cool purple tones.',
              'Abstract portrait animation, subtle light leakage and soft bokeh transitions, luxurious vibe.',
              'System Optimized Prompt: Abstract portrait animation, subtle light leakage and soft bokeh transitions, luxurious vibe, smooth render.',
              '/resources/me.png', NULL, 'PENDING')
    `).run(p2Id);
    const img3Id = img3.lastInsertRowid;

    db.prepare(`
      INSERT INTO comments (imageId, content, versionNumber)
      VALUES (?, 'Initial prompt: Abstract portrait animation, subtle light leakage and soft bokeh transitions, luxurious vibe.', 1)
    `).run(img3Id);
  }
};

// Initialize database tables safely across multiple processes
try {
  // Check if settings table already exists to avoid concurrent write collisions during builds
  const tableExists = db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='settings'").get();
  
  if (!tableExists) {
    db.exec(`
      CREATE TABLE IF NOT EXISTS waitlist (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        email TEXT UNIQUE NOT NULL,
        name TEXT NOT NULL,
        joinedAt DATETIME DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS projects (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        description TEXT,
        category TEXT NOT NULL,
        iconName TEXT NOT NULL,
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS images (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        projectId INTEGER NOT NULL,
        title TEXT NOT NULL,
        description TEXT,
        prompt TEXT,
        optimizedPrompt TEXT,
        sourceImageUrl TEXT NOT NULL,
        videoUrl TEXT,
        status TEXT NOT NULL DEFAULT 'PENDING',
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY(projectId) REFERENCES projects(id) ON DELETE CASCADE
      );

      CREATE TABLE IF NOT EXISTS comments (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        imageId INTEGER NOT NULL,
        content TEXT NOT NULL,
        versionNumber INTEGER NOT NULL,
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY(imageId) REFERENCES images(id) ON DELETE CASCADE
      );

      CREATE TABLE IF NOT EXISTS settings (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        darkMode INTEGER DEFAULT 1,
        email TEXT NOT NULL,
        contactName TEXT NOT NULL,
        cardBrand TEXT DEFAULT 'Visa',
        cardLast4 TEXT DEFAULT '4242',
        credits INTEGER DEFAULT 100
      );
    `);
    
    seedDatabase();
  }
} catch (error) {
  const err = error as { code?: string };
  if (err.code === 'SQLITE_BUSY') {
    console.warn('Database busy during initialization, checking if tables exist...');
    try {
      const tableExists = db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='settings'").get();
      if (!tableExists) {
        throw error;
      }
    } catch {
      throw error;
    }
  } else {
    throw error;
  }
}

export default db;
