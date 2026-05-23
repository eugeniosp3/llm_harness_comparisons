"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { MEDIA } from "../lib/constants";
import type { ImageDraft } from "../lib/types";
import { loadStudio, saveStudio, StudioState, uid, uploadImage } from "./studioStore";

export function ProjectPage({ id }: { id: string }) {
  const [state, setState] = useState<StudioState | null>(null);
  const [preview, setPreview] = useState(MEDIA.poster);
  const [uploadStatus, setUploadStatus] = useState("");
  useEffect(() => {
    let mounted = true;
    loadStudio().then((next) => { if (mounted) setState(next); });
    return () => { mounted = false; };
  }, []);
  useEffect(() => { if (state) void saveStudio(state); }, [state]);

  const project = state?.projects.find((item) => item.id === id);
  const images = state?.images.filter((item) => item.projectId === id) ?? [];

  function createImage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!state || !project) return;
    const form = new FormData(event.currentTarget);
    const title = String(form.get("title") || "").trim();
    const description = String(form.get("description") || "").trim().slice(0, 500);
    if (!title) return;
    const now = new Date().toISOString();
    const image: ImageDraft = { id: uid("image"), projectId: project.id, title, description, sourceUrl: preview, status: "empty", createdAt: now, updatedAt: now };
    setState({ ...state, images: [image, ...state.images] });
    event.currentTarget.reset();
    setPreview(MEDIA.poster);
  }

  async function fileChanged(file?: File) {
    if (!file) return;
    setUploadStatus("Uploading image…");
    setPreview(URL.createObjectURL(file));
    try {
      const url = await uploadImage(file);
      setPreview(url);
      setUploadStatus("Image saved locally.");
    } catch (error) {
      setUploadStatus(error instanceof Error ? error.message : "Upload failed");
    }
  }

  function deleteImage(image: ImageDraft) {
    if (!state || !confirm(`Delete image draft “${image.title}”?`)) return;
    setState({ ...state, images: state.images.filter((item) => item.id !== image.id), versions: state.versions.filter((version) => version.imageId !== image.id) });
  }

  if (!state) return <main className="p-12 text-zinc-400">Loading…</main>;
  if (!project) return <main className="p-12"><Link className="btn-secondary rounded-full px-4 py-2" href="/studio">Back to Studio</Link><p className="mt-8 text-zinc-400">Project not found.</p></main>;

  return (
    <main className="min-h-screen px-5 py-20 md:px-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <nav className="text-sm text-zinc-400"><Link href="/studio" className="hover:text-white">Studio</Link> / <span>{project.title}</span></nav>
        <header className="glass rounded-[2rem] p-8">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-white/10 text-3xl">{project.icon}</div>
            <div>
              <p className="text-xs font-black uppercase tracking-[0.28em] text-cyan-200">{project.category}</p>
              <h1 className="text-5xl font-black tracking-[-0.06em] md:text-7xl">{project.title}</h1>
            </div>
          </div>
          <p className="mt-5 max-w-3xl text-zinc-400">{project.description || "No project description."}</p>
        </header>

        <form onSubmit={createImage} className="glass grid gap-5 rounded-[2rem] p-6 md:grid-cols-[260px_1fr]">
          <label className="group flex min-h-56 cursor-pointer flex-col items-center justify-center overflow-hidden rounded-[1.5rem] border border-dashed border-white/20 bg-white/5 text-center">
            <img src={preview} alt="Upload preview" className="h-full min-h-56 w-full object-cover transition group-hover:scale-105" />
            <input className="sr-only" type="file" accept="image/*" onChange={(event) => fileChanged(event.target.files?.[0])} />
          </label>
          <div>
            <h2 className="text-2xl font-black">Add image</h2>
            <p className="mt-2 text-sm text-zinc-400">Tap the preview to choose a local image. Uploads are copied into local app storage so drafts survive refresh.</p>
            {uploadStatus && <p className="mt-2 text-sm text-cyan-200" role="status">{uploadStatus}</p>}
            <div className="mt-5 grid gap-4 md:grid-cols-2">
              <label className="text-sm font-bold">Title<input className="input mt-2" name="title" required /></label>
              <label className="text-sm font-bold">Description <span className="text-zinc-500">max 500</span><textarea className="input mt-2 min-h-24" name="description" maxLength={500} /></label>
            </div>
            <button className="btn-primary mt-5 rounded-full px-6 py-3">Create image draft</button>
          </div>
        </form>

        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {images.length === 0 && <div className="glass rounded-[2rem] p-8 text-zinc-400">Add the first still to start directing motion.</div>}
          {images.map((image) => (
            <article key={image.id} className="glass overflow-hidden rounded-[2rem]">
              <img src={image.sourceUrl} alt={image.title} className="h-56 w-full object-cover" />
              <div className="p-6">
                <div className="flex items-center justify-between gap-3"><span className="rounded-full bg-white/10 px-3 py-1 text-xs uppercase tracking-[0.18em] text-cyan-100">{image.status}</span><button onClick={() => deleteImage(image)} className="text-sm text-zinc-500 hover:text-white">Delete</button></div>
                <h3 className="mt-4 text-2xl font-black">{image.title}</h3>
                <p className="mt-2 line-clamp-3 text-zinc-400">{image.description || "No description."}</p>
                <Link href={`/studio/projects/${project.id}/images/${image.id}`} className="btn-secondary mt-5 inline-flex rounded-full px-4 py-2">Open editor</Link>
              </div>
            </article>
          ))}
        </section>
      </div>
    </main>
  );
}
