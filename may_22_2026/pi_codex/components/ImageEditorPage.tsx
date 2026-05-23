"use client";

import Link from "next/link";
import { FormEvent, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { CREDIT_COST, MEDIA, OPTIMIZED_SYSTEM_PROMPT } from "../lib/constants";
import { loadStudio, saveStudio, StudioState, uid } from "./studioStore";

export function ImageEditorPage({ projectId, imageId }: { projectId: string; imageId: string }) {
  const [state, setState] = useState<StudioState | null>(null);
  const [modal, setModal] = useState<"image" | "video" | "help" | null>(null);
  const [prompt, setPrompt] = useState("");
  const [newVersion, setNewVersion] = useState("");
  const [showGuardrail, setShowGuardrail] = useState(false);
  const [isEditingMeta, setIsEditingMeta] = useState(false);

  useEffect(() => {
    let mounted = true;
    loadStudio().then((next) => { if (mounted) setState(next); });
    return () => { mounted = false; };
  }, []);
  useEffect(() => { if (state) void saveStudio(state); }, [state]);

  const project = state?.projects.find((item) => item.id === projectId);
  const image = state?.images.find((item) => item.id === imageId);
  const versions = useMemo(() => (state?.versions ?? []).filter((item) => item.imageId === imageId), [state, imageId]);
  const hasInitialVersion = versions.length > 0;
  const canEditMetadata = !hasInitialVersion || isEditingMeta;
  const canSubmit = !hasInitialVersion && Boolean(image?.title && image.description && prompt.trim());

  function updateImage(patch: Partial<NonNullable<typeof image>>) {
    if (!image) return;
    setState((current) => current ? { ...current, images: current.images.map((item) => item.id === image.id ? { ...item, ...patch, updatedAt: new Date().toISOString() } : item) } : current);
  }

  function patchImage(patch: Partial<NonNullable<typeof image>>) {
    if (!canEditMetadata) return;
    updateImage(patch);
  }

  function completeGeneration(versionPrompt: string, label: string) {
    if (!image) return;
    const version = { id: uid("version"), imageId: image.id, label, prompt: versionPrompt, createdAt: new Date().toISOString(), status: "ready" as const };
    setState((current) => current ? {
      ...current,
      images: current.images.map((item) => item.id === image.id ? { ...item, status: "ready" as const, updatedAt: new Date().toISOString() } : item),
      versions: [...current.versions, version]
    } : current);
  }

  function submitInitial(event: FormEvent) {
    event.preventDefault();
    if (!state || !image || !canSubmit) return;
    if (!confirm(`Generate Version ${versions.length + 1}? This demo simulates a ${CREDIT_COST}-credit image-to-video job.`)) return;
    updateImage({ status: "generating" });
    const submitted = prompt.trim();
    setPrompt("");
    setTimeout(() => completeGeneration(submitted, `Version ${versions.length + 1}`), 900);
  }

  function submitVersion(event: FormEvent) {
    event.preventDefault();
    if (!state || !image || !newVersion.trim()) return;
    const context = versions.map((v) => `${v.label}: ${v.prompt}`).join("\n");
    if (!confirm("Send this as a new version? It will include prior version context and simulate regeneration.")) return;
    updateImage({ status: "generating" });
    const submitted = `Previous context:\n${context}\n\nNew direction:\n${newVersion.trim()}`;
    setNewVersion("");
    setTimeout(() => completeGeneration(submitted, `Version ${versions.length + 1}`), 900);
  }

  if (!state) return <main className="p-12 text-zinc-400">Loading…</main>;
  if (!project || !image) return <main className="p-12"><Link className="btn-secondary rounded-full px-4 py-2" href="/studio">Back to Studio</Link><p className="mt-8 text-zinc-400">Image draft not found.</p></main>;

  return (
    <main className="min-h-screen px-5 py-20 md:px-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <nav className="flex flex-wrap items-center justify-between gap-3 text-sm text-zinc-400">
          <div><Link href="/studio" className="hover:text-white">Studio</Link> / <Link href={`/studio/projects/${project.id}`} className="hover:text-white">{project.title}</Link> / <span>{image.title}</span></div>
          <button onClick={() => setModal("help")} className="btn-secondary rounded-full px-4 py-2">HELP</button>
        </nav>

        <section className="grid gap-5 lg:grid-cols-2">
          <button onClick={() => setModal("image")} className="glass group overflow-hidden rounded-[2rem] p-0 text-left">
            <div className="p-4 text-xs font-black uppercase tracking-[0.24em] text-cyan-200">Source image · tap to expand</div>
            <img src={image.sourceUrl} alt={image.title} className="h-[480px] w-full object-cover transition group-hover:scale-[1.02]" />
          </button>
          <button disabled={image.status !== "ready"} onClick={() => setModal("video")} className="glass overflow-hidden rounded-[2rem] p-0 text-left disabled:cursor-not-allowed">
            <div className="flex items-center justify-between p-4 text-xs font-black uppercase tracking-[0.24em] text-amber-200"><span>Generated video</span><span>{image.status}</span></div>
            {image.status === "generating" ? (
              <div className="shimmer flex h-[480px] items-center justify-center text-center text-xl font-black text-white">Generating cinematic motion…</div>
            ) : image.status === "ready" ? (
              <video src={MEDIA.video} className="h-[480px] w-full object-cover" muted playsInline autoPlay loop />
            ) : (
              <div className="flex h-[480px] items-center justify-center bg-white/5 p-8 text-center text-zinc-400">Placeholder inactive. Complete the metadata and prompt, then submit to simulate video generation.</div>
            )}
          </button>
        </section>

        <section className="grid gap-5 lg:grid-cols-[.9fr_1.1fr]">
          <form onSubmit={submitInitial} className="glass rounded-[2rem] p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h1 className="text-3xl font-black tracking-tight">Direct the image</h1>
                <p className="mt-2 text-sm text-zinc-400">After the initial prompt is submitted, title and description lock. Press Edit metadata to change only those fields; edits never change the original prompt.</p>
              </div>
              {hasInitialVersion && <button type="button" onClick={() => setIsEditingMeta((value) => !value)} className="btn-secondary shrink-0 rounded-full px-4 py-2 text-sm">{isEditingMeta ? "Done" : "Edit metadata"}</button>}
            </div>
            <label className="mt-5 block text-sm font-bold">Title<input className="input mt-2 disabled:opacity-50" disabled={!canEditMetadata} value={image.title} onChange={(e) => patchImage({ title: e.target.value })} required /></label>
            <label className="mt-4 block text-sm font-bold">Description <span className="text-zinc-500">max 500</span><textarea className="input mt-2 min-h-24 disabled:opacity-50" disabled={!canEditMetadata} value={image.description} maxLength={500} onChange={(e) => patchImage({ description: e.target.value })} required /></label>
            <label className="mt-4 block text-sm font-bold">Steering prompt<textarea className="input mt-2 min-h-28 disabled:opacity-50" disabled={hasInitialVersion || image.status === "generating"} value={prompt} onChange={(e) => setPrompt(e.target.value)} placeholder={hasInitialVersion ? "Initial prompt is locked into Version 1. Use New version for changes." : "Describe camera motion, atmosphere, lighting, and what should stay faithful to the image."} /></label>
            <button disabled={!canSubmit || image.status === "generating"} className="btn-primary mt-5 w-full rounded-full px-6 py-3 disabled:opacity-40">{hasInitialVersion ? "Initial version locked" : "Submit initial version"}</button>
            <div className="mt-5 rounded-3xl border border-white/10 bg-white/5 p-4">
              <button type="button" onClick={() => setShowGuardrail(!showGuardrail)} className="text-left text-sm font-black text-cyan-100">Why this stays on-rails</button>
              {showGuardrail && <p className="mt-3 text-sm leading-6 text-zinc-400">{OPTIMIZED_SYSTEM_PROMPT}</p>}
            </div>
          </form>

          <div className="glass rounded-[2rem] p-6">
            <h2 className="text-3xl font-black tracking-tight">Versions</h2>
            <p className="mt-2 text-sm text-zinc-400">Each new direction is confirmed before regeneration and includes the prior timeline as context.</p>
            <form onSubmit={submitVersion} className="mt-5 flex flex-col gap-3 md:flex-row">
              <input className="input" value={newVersion} onChange={(e) => setNewVersion(e.target.value)} placeholder="Add the next direction…" />
              <button disabled={!newVersion.trim() || image.status === "generating"} className="btn-secondary rounded-full px-5 py-3 disabled:opacity-40">New version</button>
            </form>
            <div className="mt-6 space-y-3">
              {versions.length === 0 && <p className="rounded-3xl bg-white/5 p-5 text-zinc-400">No versions yet. Submit the initial prompt to create Version 1.</p>}
              {versions.map((version) => (
                <article key={version.id} className="rounded-3xl border border-white/10 bg-white/5 p-5">
                  <div className="flex items-center justify-between gap-3"><strong>{version.label}</strong><span className="text-xs uppercase tracking-[0.18em] text-cyan-200">{version.status}</span></div>
                  <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-zinc-400">{version.prompt}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
      </div>

      {modal && <Modal onClose={() => setModal(null)}>{modal === "image" ? <img src={image.sourceUrl} alt={image.title} className="max-h-[84vh] rounded-[2rem] object-contain" /> : modal === "video" ? <video src={MEDIA.video} className="max-h-[84vh] rounded-[2rem]" controls autoPlay muted /> : <Help />}</Modal>}
    </main>
  );
}

function Modal({ children, onClose }: { children: ReactNode; onClose: () => void }) {
  return <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/82 p-5" onClick={onClose}><div onClick={(e) => e.stopPropagation()}>{children}<button onClick={onClose} className="btn-primary mt-4 rounded-full px-5 py-3">Close</button></div></div>;
}

function Help() {
  return <div className="glass max-w-xl rounded-[2rem] p-6"><h2 className="text-3xl font-black">How versions work</h2><p className="mt-4 leading-7 text-zinc-300">Version 1 is the initial steering prompt. Every later version is a new direction that includes prior version context, so changes accumulate intentionally. Confirming a version simulates a regeneration job and would spend credits in the production app.</p></div>;
}
