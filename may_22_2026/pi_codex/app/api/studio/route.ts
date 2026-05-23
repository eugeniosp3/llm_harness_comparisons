import { NextRequest, NextResponse } from "next/server";
import { MEDIA, OPTIMIZED_SYSTEM_PROMPT } from "../../../lib/constants";
import { openDb } from "../../../lib/db";
import type { ImageDraft, Project, Version } from "../../../lib/types";

export const runtime = "nodejs";

type StudioState = { projects: Project[]; images: ImageDraft[]; versions: Version[] };

const seededAt = "2026-01-01T00:00:00.000Z";
const seedState: StudioState = {
  projects: [
    { id: "alpine-launch", title: "Alpine Launch", category: "Campaign", icon: "🏁", description: "Cinematic mountain and product motion studies for launch content.", createdAt: seededAt }
  ],
  images: [
    { id: "train-scene", projectId: "alpine-launch", title: "Mountain train key visual", description: "Reference image generated into the sample motion background.", sourceUrl: MEDIA.poster, status: "ready", createdAt: seededAt, updatedAt: seededAt }
  ],
  versions: [
    { id: "v1", imageId: "train-scene", label: "Version 1", prompt: "Animate the illustrated train scene with subtle camera drift, moving steam, flowing water, and cinematic depth while preserving the original composition.", createdAt: seededAt, status: "ready" }
  ]
};

function normalizeState(input: Partial<StudioState>): StudioState {
  return {
    projects: (input.projects || []).map((project) => ({
      id: String(project.id),
      title: String(project.title || "").slice(0, 120),
      category: String(project.category || "").slice(0, 30),
      icon: String(project.icon || "◆").slice(0, 8),
      description: String(project.description || "").slice(0, 500),
      createdAt: String(project.createdAt || new Date().toISOString())
    })).filter((project) => project.id && project.title && project.category),
    images: (input.images || []).map((image) => ({
      id: String(image.id),
      projectId: String(image.projectId),
      title: String(image.title || "").slice(0, 120),
      description: String(image.description || "").slice(0, 500),
      sourceUrl: String(image.sourceUrl || MEDIA.poster),
      status: ["empty", "generating", "ready", "error"].includes(String(image.status)) ? image.status : "empty",
      createdAt: String(image.createdAt || new Date().toISOString()),
      updatedAt: String(image.updatedAt || new Date().toISOString())
    })).filter((image) => image.id && image.projectId && image.title),
    versions: (input.versions || []).map((version) => ({
      id: String(version.id),
      imageId: String(version.imageId),
      label: String(version.label || "Version"),
      prompt: String(version.prompt || "").slice(0, 6000),
      createdAt: String(version.createdAt || new Date().toISOString()),
      status: ["submitted", "generating", "ready", "error"].includes(String(version.status)) ? version.status : "submitted"
    })).filter((version) => version.id && version.imageId && version.prompt)
  };
}

function readState(): StudioState {
  const db = openDb();
  try {
    const count = db.prepare("SELECT COUNT(*) AS count FROM projects").get() as { count: number };
    if (!count.count) writeState(seedState, db);
    const projects = db.prepare("SELECT id, title, category, icon, description, created_at AS createdAt FROM projects ORDER BY created_at DESC").all() as Project[];
    const images = db.prepare("SELECT id, project_id AS projectId, title, description, source_url AS sourceUrl, status, created_at AS createdAt, updated_at AS updatedAt FROM images ORDER BY created_at DESC").all() as ImageDraft[];
    const versions = db.prepare("SELECT id, image_id AS imageId, label, prompt, status, created_at AS createdAt FROM video_versions ORDER BY created_at ASC").all() as Version[];
    return { projects, images, versions };
  } finally {
    db.close();
  }
}

function writeState(state: StudioState, existingDb?: ReturnType<typeof openDb>) {
  const db = existingDb || openDb();
  const normalized = normalizeState(state);
  try {
    db.exec("BEGIN IMMEDIATE TRANSACTION;");
    db.exec("DELETE FROM video_versions; DELETE FROM images; DELETE FROM projects;");
    const projectStmt = db.prepare("INSERT INTO projects (id, title, category, icon, description, created_at) VALUES (:id, :title, :category, :icon, :description, :createdAt)");
    const imageStmt = db.prepare("INSERT INTO images (id, project_id, title, description, source_url, status, created_at, updated_at) VALUES (:id, :projectId, :title, :description, :sourceUrl, :status, :createdAt, :updatedAt)");
    const versionStmt = db.prepare("INSERT INTO video_versions (id, image_id, label, prompt, status, created_at) VALUES (:id, :imageId, :label, :prompt, :status, :createdAt)");
    normalized.projects.forEach((project) => projectStmt.run(project));
    const projectIds = new Set(normalized.projects.map((project) => project.id));
    normalized.images.filter((image) => projectIds.has(image.projectId)).forEach((image) => imageStmt.run(image));
    const imageIds = new Set(normalized.images.map((image) => image.id));
    normalized.versions.filter((version) => imageIds.has(version.imageId)).forEach((version) => versionStmt.run(version));
    db.exec("COMMIT;");
  } catch (error) {
    db.exec("ROLLBACK;");
    throw error;
  } finally {
    if (!existingDb) db.close();
  }
}

export async function GET() {
  return NextResponse.json({ ...readState(), optimizedSystemPrompt: OPTIMIZED_SYSTEM_PROMPT });
}

export async function POST(request: NextRequest) {
  let payload: StudioState;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  try {
    writeState(payload);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Could not save Studio state" }, { status: 500 });
  }
}
