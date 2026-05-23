"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { GlassPanel } from "@/components/GlassPanel";
import type { ImageRow, ProjectRow } from "@/lib/db";

export function ProjectViewClient({
  project,
  initialImages,
}: {
  project: ProjectRow;
  initialImages: ImageRow[];
}) {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [images, setImages] = useState(initialImages);
  const [form, setForm] = useState({ title: "", description: "" });
  const [uploadPath, setUploadPath] = useState<string | null>(null);
  const [uploadName, setUploadName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function refresh() {
    const res = await fetch(`/api/projects/${project.id}/images`);
    setImages(await res.json());
  }

  async function onFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError("");
    setBusy(true);
    try {
      const body = new FormData();
      body.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Upload failed");
      setUploadPath(data.path);
      setUploadName(file.name);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
      setUploadPath(null);
      setUploadName("");
    } finally {
      setBusy(false);
    }
  }

  async function addImage(e: React.FormEvent) {
    e.preventDefault();
    if (!uploadPath) {
      setError("Upload an image first");
      return;
    }
    setBusy(true);
    await fetch(`/api/projects/${project.id}/images`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, image_path: uploadPath }),
    });
    setForm({ title: "", description: "" });
    setUploadPath(null);
    setUploadName("");
    if (fileRef.current) fileRef.current.value = "";
    await refresh();
    router.refresh();
    setBusy(false);
  }

  async function removeImage(id: number) {
    if (!confirm("Delete this image?")) return;
    await fetch(`/api/images/${id}`, { method: "DELETE" });
    await refresh();
    router.refresh();
  }

  return (
    <>
      <h1 className="text-4xl font-semibold tracking-tight">{project.title}</h1>
      <p className="mt-2 max-w-2xl text-sm text-zinc-400">{project.description}</p>

      <div className="mt-10 grid gap-6 lg:grid-cols-[1.1fr_.9fr]">
        <section className="grid gap-4 sm:grid-cols-2">
          {images.map((image) => (
            <GlassPanel key={image.id} className="overflow-hidden p-0">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={image.image_path}
                alt={image.title}
                className="h-40 w-full object-cover"
              />
              <div className="p-4">
                <div className="flex items-start justify-between gap-2">
                  <Link
                    href={`/studio/${project.id}/${image.id}`}
                    className="font-medium hover:underline"
                  >
                    {image.title || "Untitled image"}
                  </Link>
                  <button
                    type="button"
                    onClick={() => removeImage(image.id)}
                    className="text-xs text-zinc-500 hover:text-red-400"
                  >
                    Delete
                  </button>
                </div>
                <p className="mt-2 line-clamp-2 text-sm text-zinc-400">
                  {image.description || "No description"}
                </p>
                <p className="mt-3 text-xs uppercase tracking-wider text-zinc-500">
                  {image.status}
                </p>
              </div>
            </GlassPanel>
          ))}
          {!images.length ? (
            <GlassPanel className="sm:col-span-2 text-sm text-zinc-400">
              No images in this project yet. Upload one on the right.
            </GlassPanel>
          ) : null}
        </section>

        <GlassPanel>
          <h2 className="text-xl font-semibold">Upload image</h2>
          <form onSubmit={addImage} className="mt-5 space-y-4">
            <label className="block text-sm">
              <span className="mb-2 block text-zinc-400">Image file</span>
              <input
                ref={fileRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={onFileChange}
                className="field"
              />
              {uploadName ? (
                <span className="mt-2 block text-xs text-emerald-400">
                  Ready: {uploadName}
                </span>
              ) : null}
            </label>
            <label className="block text-sm">
              <span className="mb-2 block text-zinc-400">Title</span>
              <input
                required
                className="field"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
              />
            </label>
            <label className="block text-sm">
              <span className="mb-2 block text-zinc-400">
                Description (500 chars)
              </span>
              <textarea
                required
                maxLength={500}
                rows={4}
                className="field"
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
              />
            </label>
            {error ? <p className="text-sm text-red-400">{error}</p> : null}
            <button
              type="submit"
              disabled={busy || !uploadPath}
              className="w-full rounded-2xl bg-[#e08a2e] py-3 text-sm font-medium text-black disabled:opacity-40"
            >
              {busy ? "Working…" : "Add image"}
            </button>
          </form>
        </GlassPanel>
      </div>
    </>
  );
}
