"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Plus, Trash2, Search } from "lucide-react";
import { StudioShell } from "@/components/studio/StudioShell";
import { NewProjectModal } from "@/components/studio/NewProjectModal";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { Logo } from "@/components/Logo";
import { getProjectIcon } from "@/lib/icons";
import type { ProjectRow } from "@/lib/db";

type Project = ProjectRow & { image_count: number };

export default function AllProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [pendingDelete, setPendingDelete] = useState<Project | null>(null);
  const router = useRouter();

  async function load() {
    setLoading(true);
    const r = await fetch("/api/projects");
    setProjects(await r.json());
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  async function confirmDelete() {
    if (!pendingDelete) return;
    await fetch(`/api/projects/${pendingDelete.id}`, { method: "DELETE" });
    setPendingDelete(null);
    load();
  }

  const filtered = projects.filter((p) => {
    const s = q.trim().toLowerCase();
    if (!s) return true;
    return (
      p.title.toLowerCase().includes(s) ||
      p.category.toLowerCase().includes(s) ||
      p.description.toLowerCase().includes(s)
    );
  });

  return (
    <StudioShell crumbs={[{ label: "All Projects" }]}>
      <header className="flex items-end justify-between gap-4 flex-wrap mb-7">
        <div>
          <p className="timecode opacity-60">workspace</p>
          <h1 className="font-display tracking-tighter font-semibold text-3xl mt-1">
            All Projects
          </h1>
          <p className="text-bone/60 text-[13.5px] mt-1.5 max-w-md">
            Group images you want to turn into motion. Great for content
            calendars, drops, and series.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search
              size={14}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-bone/40"
            />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search projects"
              className="field pl-9 w-[240px]"
              aria-label="Search projects"
            />
          </div>
          <button onClick={() => setOpen(true)} className="btn btn-primary">
            <Plus size={14} /> New project
          </button>
        </div>
      </header>

      {loading ? (
        <SkeletonGrid />
      ) : filtered.length === 0 ? (
        <EmptyState onCreate={() => setOpen(true)} />
      ) : (
        <ul className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filtered.map((p) => {
            const { Icon } = getProjectIcon(p.icon);
            return (
              <li key={p.id} className="group">
                <Link
                  href={`/studio/${p.id}`}
                  className="block glass-thin rounded-2xl p-5 h-full transition hover:-translate-y-0.5 hover:bg-white/[0.05]"
                >
                  <div className="flex items-start justify-between">
                    <div className="h-10 w-10 rounded-xl bg-ember/10 border border-ember/30 grid place-items-center">
                      <Icon size={17} className="text-ember" />
                    </div>
                    <button
                      onClick={(e) => {
                        e.preventDefault();
                        setPendingDelete(p);
                      }}
                      aria-label="Delete project"
                      className="opacity-0 group-hover:opacity-100 transition btn btn-ghost p-2"
                      title="Delete project"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                  <h3 className="mt-4 font-display tracking-tight font-semibold text-lg">
                    {p.title}
                  </h3>
                  {p.category && (
                    <span className="inline-block mt-1 timecode text-bone/60">
                      {p.category}
                    </span>
                  )}
                  {p.description && (
                    <p className="mt-2 text-bone/65 text-[13px] line-clamp-3 leading-relaxed">
                      {p.description}
                    </p>
                  )}
                  <div className="mt-4 timecode opacity-50">
                    {p.image_count} image{p.image_count === 1 ? "" : "s"}
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}

      <NewProjectModal
        open={open}
        onClose={() => setOpen(false)}
        onCreated={(id) => {
          setOpen(false);
          router.push(`/studio/${id}`);
        }}
      />

      <ConfirmDialog
        open={!!pendingDelete}
        destructive
        title={`Delete "${pendingDelete?.title ?? ""}"?`}
        body="This will permanently delete the project and every image and take inside it. This action cannot be undone."
        confirmLabel="Delete project"
        onCancel={() => setPendingDelete(null)}
        onConfirm={confirmDelete}
      />
    </StudioShell>
  );
}

function EmptyState({ onCreate }: { onCreate: () => void }) {
  return (
    <div className="glass-thin rounded-3xl p-12 text-center max-w-2xl mx-auto">
      <div className="flex justify-center mb-4">
        <Logo size="lg" />
      </div>
      <h2 className="font-display tracking-tighter text-2xl font-semibold">
        Nothing here yet.
      </h2>
      <p className="text-bone/60 mt-2 max-w-md mx-auto text-[14px] leading-relaxed">
        Create your first project to start grouping images you'll turn into
        motion.
      </p>
      <button onClick={onCreate} className="btn btn-primary mt-6">
        <Plus size={14} /> Create project
      </button>
    </div>
  );
}

function SkeletonGrid() {
  return (
    <ul className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
      {Array.from({ length: 6 }).map((_, i) => (
        <li
          key={i}
          className="glass-thin rounded-2xl p-5 h-40 shimmer"
          aria-hidden
        />
      ))}
    </ul>
  );
}
