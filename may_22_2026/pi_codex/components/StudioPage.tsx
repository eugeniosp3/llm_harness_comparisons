"use client";

import Link from "next/link";
import { FormEvent, useEffect, useMemo, useState } from "react";
import { PROJECT_ICONS } from "../lib/constants";
import type { Project } from "../lib/types";
import { loadStudio, saveStudio, StudioState, uid } from "./studioStore";

export function StudioPage() {
  const [state, setState] = useState<StudioState | null>(null);
  const [selectedIcon, setSelectedIcon] = useState(PROJECT_ICONS[0]);

  useEffect(() => {
    let mounted = true;
    loadStudio().then((next) => { if (mounted) setState(next); });
    return () => { mounted = false; };
  }, []);
  useEffect(() => { if (state) void saveStudio(state); }, [state]);

  const projects = state?.projects ?? [];
  const counts = useMemo(() => new Map((state?.images ?? []).map((img) => [img.projectId, 0])), [state]);
  (state?.images ?? []).forEach((img) => counts.set(img.projectId, (counts.get(img.projectId) ?? 0) + 1));

  function createProject(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const title = String(form.get("title") || "").trim();
    const category = String(form.get("category") || "").trim().slice(0, 30);
    const description = String(form.get("description") || "").trim().slice(0, 500);
    if (!state || !title || !category) return;
    const project: Project = { id: uid("project"), title, category, description, icon: selectedIcon.icon, createdAt: new Date().toISOString() };
    setState({ ...state, projects: [project, ...state.projects] });
    event.currentTarget.reset();
    setSelectedIcon(PROJECT_ICONS[0]);
  }

  function deleteProject(project: Project) {
    if (!state || !confirm(`Delete project “${project.title}” and its image drafts?`)) return;
    const imageIds = new Set(state.images.filter((img) => img.projectId === project.id).map((img) => img.id));
    setState({
      projects: state.projects.filter((item) => item.id !== project.id),
      images: state.images.filter((img) => img.projectId !== project.id),
      versions: state.versions.filter((version) => !imageIds.has(version.imageId))
    });
  }

  return (
    <main className="min-h-screen px-5 py-20 md:px-8">
      <div className="mx-auto grid max-w-7xl gap-6 md:grid-cols-[240px_1fr]">
        <aside className="glass h-fit rounded-[2rem] p-4">
          <nav className="flex gap-2 md:flex-col">
            <Link className="rounded-2xl bg-white/10 px-4 py-3 font-bold" href="/studio">All Projects</Link>
            <Link className="rounded-2xl px-4 py-3 text-zinc-400 hover:bg-white/10" href="/">Landing</Link>
          </nav>
        </aside>
        <section className="space-y-6">
          <header className="glass rounded-[2rem] p-6 md:p-8">
            <p className="text-xs font-black uppercase tracking-[0.28em] text-amber-300">Studio workplane</p>
            <h1 className="mt-3 text-5xl font-black tracking-[-0.06em] md:text-7xl">Projects</h1>
            <p className="mt-4 text-zinc-400">Create collections for content calendars, campaigns, products, and image-to-video batches. Demo data is stored locally in this browser.</p>
          </header>

          <form onSubmit={createProject} className="glass rounded-[2rem] p-6">
            <h2 className="text-2xl font-black">New project</h2>
            <div className="mt-5 grid gap-4 md:grid-cols-2">
              <label className="text-sm font-bold">Title<input className="input mt-2" name="title" required /></label>
              <label className="text-sm font-bold">Category <span className="text-zinc-500">max 30</span><input className="input mt-2" name="category" maxLength={30} required /></label>
            </div>
            <label className="mt-4 block text-sm font-bold">Description <span className="text-zinc-500">max 500</span><textarea className="input mt-2 min-h-24" name="description" maxLength={500} /></label>
            <div className="mt-5 grid grid-cols-4 gap-2 md:grid-cols-10">
              {PROJECT_ICONS.map((item) => (
                <button key={item.label} type="button" title={item.label} onClick={() => setSelectedIcon(item)} className={`rounded-2xl border p-3 text-xl ${selectedIcon.label === item.label ? "border-amber-300 bg-amber-300/15" : "border-white/10 bg-white/5"}`}>{item.icon}</button>
              ))}
            </div>
            <button className="btn-primary mt-5 rounded-full px-6 py-3">Create project</button>
          </form>

          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {projects.length === 0 && <div className="glass rounded-[2rem] p-8 text-zinc-400">No projects yet. Create your first motion board.</div>}
            {projects.map((project) => (
              <article key={project.id} className="glass rounded-[2rem] p-6">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex h-14 w-14 items-center justify-center rounded-3xl bg-white/10 text-2xl">{project.icon}</div>
                  <button onClick={() => deleteProject(project)} className="rounded-full border border-white/10 px-3 py-1 text-sm text-zinc-400 hover:text-white">Delete</button>
                </div>
                <h3 className="mt-5 text-2xl font-black">{project.title}</h3>
                <p className="mt-1 text-sm uppercase tracking-[0.2em] text-cyan-200">{project.category}</p>
                <p className="mt-4 line-clamp-3 text-zinc-400">{project.description || "No description yet."}</p>
                <div className="mt-6 flex items-center justify-between">
                  <span className="text-sm text-zinc-500">{counts.get(project.id) ?? 0} images</span>
                  <Link href={`/studio/projects/${project.id}`} className="btn-secondary rounded-full px-4 py-2">Open</Link>
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
