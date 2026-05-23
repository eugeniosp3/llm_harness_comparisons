"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { GlassPanel } from "@/components/GlassPanel";
import { PROJECT_ICONS } from "@/lib/constants";
import { getProjectIcon } from "@/lib/utils";
import type { ProjectRow } from "@/lib/db";

export function StudioProjectsClient({
  initialProjects,
}: {
  initialProjects: ProjectRow[];
}) {
  const router = useRouter();
  const [projects, setProjects] = useState(initialProjects);
  const [form, setForm] = useState({
    title: "",
    description: "",
    category: "",
    icon: "Sparkles" as (typeof PROJECT_ICONS)[number],
  });

  async function refresh() {
    const res = await fetch("/api/projects");
    setProjects(await res.json());
  }

  async function createProject(e: React.FormEvent) {
    e.preventDefault();
    await fetch("/api/projects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setForm({ title: "", description: "", category: "", icon: "Sparkles" });
    await refresh();
    router.refresh();
  }

  async function removeProject(id: number) {
    if (!confirm("Delete this project and all images?")) return;
    await fetch(`/api/projects/${id}`, { method: "DELETE" });
    await refresh();
    router.refresh();
  }

  return (
    <>
      <div className="mb-8">
        <h1 className="text-4xl font-semibold tracking-tight">All Projects</h1>
        <p className="mt-2 text-sm text-zinc-400">
          Batch image-to-video work for content calendars and campaigns.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.1fr_.9fr]">
        <section className="grid gap-4 sm:grid-cols-2">
          {projects.map((project) => {
            const Icon = getProjectIcon(project.icon);
            return (
              <GlassPanel key={project.id} className="flex flex-col">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="rounded-2xl border border-white/10 bg-white/5 p-3">
                      <Icon size={18} className="text-[#e08a2e]" />
                    </div>
                    <div>
                      <Link
                        href={`/studio/${project.id}`}
                        className="text-lg font-medium hover:underline"
                      >
                        {project.title}
                      </Link>
                      <p className="text-xs uppercase tracking-wider text-zinc-500">
                        {project.category || "Uncategorized"}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeProject(project.id)}
                    className="text-xs text-zinc-500 hover:text-red-400"
                  >
                    Delete
                  </button>
                </div>
                <p className="mt-4 line-clamp-3 text-sm text-zinc-400">
                  {project.description || "No description yet."}
                </p>
              </GlassPanel>
            );
          })}
          {!projects.length ? (
            <GlassPanel className="sm:col-span-2 text-sm text-zinc-400">
              No projects yet. Create your first batch on the right.
            </GlassPanel>
          ) : null}
        </section>

        <GlassPanel>
          <h2 className="text-xl font-semibold">New project</h2>
          <form onSubmit={createProject} className="mt-5 space-y-4">
            <Field label="Title">
              <input
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="field"
              />
            </Field>
            <Field label="Category (30 chars)">
              <input
                maxLength={30}
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="field"
              />
            </Field>
            <Field label="Description (500 chars)">
              <textarea
                required
                maxLength={500}
                rows={4}
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
                className="field"
              />
            </Field>
            <Field label="Icon">
              <div className="grid grid-cols-5 gap-2">
                {PROJECT_ICONS.map((icon) => {
                  const Icon = getProjectIcon(icon);
                  const active = form.icon === icon;
                  return (
                    <button
                      key={icon}
                      type="button"
                      title={icon}
                      onClick={() => setForm({ ...form, icon })}
                      className={`rounded-xl border p-2 ${active ? "border-[#e08a2e] bg-[#e08a2e]/10" : "border-white/10"}`}
                    >
                      <Icon size={16} className="mx-auto" />
                    </button>
                  );
                })}
              </div>
            </Field>
            <button
              type="submit"
              className="w-full rounded-2xl bg-[#e08a2e] py-3 text-sm font-medium text-black"
            >
              Create project
            </button>
          </form>
        </GlassPanel>
      </div>
    </>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block text-sm">
      <span className="mb-2 block text-zinc-400">{label}</span>
      {children}
    </label>
  );
}
