"use client";

import { MEDIA } from "../lib/constants";
import type { ImageDraft, Project, Version } from "../lib/types";

export type StudioState = { projects: Project[]; images: ImageDraft[]; versions: Version[] };

const KEY = "frameforge-studio-v1";
const seededAt = "2026-01-01T00:00:00.000Z";

export const seedState: StudioState = {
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

function normalize(parsed: Partial<StudioState>): StudioState {
  return { projects: parsed.projects || [], images: parsed.images || [], versions: parsed.versions || [] };
}

export async function loadStudio(): Promise<StudioState> {
  if (typeof window === "undefined") return seedState;
  try {
    const res = await fetch("/api/studio", { cache: "no-store" });
    if (res.ok) return normalize(await res.json());
  } catch {
    // Fall back to last browser snapshot when API is unavailable.
  }
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return seedState;
    return normalize(JSON.parse(raw) as StudioState);
  } catch {
    return seedState;
  }
}

export async function saveStudio(state: StudioState) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(KEY, JSON.stringify(state));
  try {
    await fetch("/api/studio", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(state)
    });
  } catch {
    // localStorage copy remains as offline backup.
  }
}

export async function uploadImage(file: File): Promise<string> {
  const form = new FormData();
  form.append("file", file);
  const res = await fetch("/api/uploads", { method: "POST", body: form });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Upload failed");
  return String(data.url);
}

export function uid(prefix: string) {
  return `${prefix}-${Math.random().toString(36).slice(2, 8)}-${Date.now().toString(36)}`;
}
