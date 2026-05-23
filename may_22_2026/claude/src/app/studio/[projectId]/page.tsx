"use client";
import { useEffect, useState, useRef } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ImagePlus, Trash2, Loader2, CheckCircle2, Pencil } from "lucide-react";
import { StudioShell } from "@/components/studio/StudioShell";
import { getProjectIcon } from "@/lib/icons";
import type { ProjectRow, ImageRow } from "@/lib/db";

type ImageItem = ImageRow & {
  current_video_path: string | null;
  current_status: string | null;
};

export default function ProjectPage() {
  const params = useParams<{ projectId: string }>();
  const projectId = Number(params.projectId);
  const router = useRouter();

  const [project, setProject] = useState<ProjectRow | null>(null);
  const [images, setImages] = useState<ImageItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingMeta, setEditingMeta] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  async function load() {
    setLoading(true);
    const [p, i] = await Promise.all([
      fetch(`/api/projects/${projectId}`).then((r) => r.json()),
      fetch(`/api/projects/${projectId}/images`).then((r) => r.json()),
    ]);
    setProject(p);
    setImages(i);
    setTitle(p.title);
    setDescription(p.description);
    setCategory(p.category);
    setLoading(false);
  }
  useEffect(() => {
    load();
  }, [projectId]);

  async function saveMeta() {
    await fetch(`/api/projects/${projectId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, description, category }),
    });
    setEditingMeta(false);
    load();
  }

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    setUploading(true);
    const form = new FormData();
    form.append("file", f);
    form.append("title", f.name.replace(/\.[^.]+$/, "").slice(0, 80));
    const r = await fetch(`/api/projects/${projectId}/images`, {
      method: "POST",
      body: form,
    });
    const data = await r.json();
    setUploading(false);
    if (data?.id) router.push(`/studio/${projectId}/${data.id}`);
  }

  async function removeImage(id: number) {
    if (!confirm("Delete this image and its takes?")) return;
    await fetch(`/api/images/${id}`, { method: "DELETE" });
    load();
  }

  const { Icon } = project
    ? getProjectIcon(project.icon)
    : { Icon: null as never };

  return (
    <StudioShell
      crumbs={[
        { href: "/studio", label: "All Projects" },
        { label: project?.title || "…" },
      ]}
    >
      <input
        type="file"
        accept="image/*"
        hidden
        ref={fileRef}
        onChange={onFile}
      />

      <header className="flex items-start justify-between gap-4 flex-wrap mb-8">
        <div className="flex items-start gap-4">
          {project && (
            <div className="h-14 w-14 rounded-2xl bg-ember/10 border border-ember/30 grid place-items-center shrink-0">
              <Icon size={22} className="text-ember" />
            </div>
          )}
          <div>
            <p className="timecode opacity-60">project</p>
            {!editingMeta ? (
              <>
                <h1 className="font-display tracking-tighter font-semibold text-3xl mt-1">
                  {project?.title || "—"}
                </h1>
                {project?.category && (
                  <span className="inline-block timecode text-bone/60 mt-1.5">
                    {project.category}
                  </span>
                )}
                {project?.description && (
                  <p className="text-bone/65 text-[14px] mt-2 max-w-2xl leading-relaxed">
                    {project.description}
                  </p>
                )}
              </>
            ) : (
              <div className="mt-1 space-y-2 max-w-xl">
                <input
                  className="field"
                  value={title}
                  onChange={(e) => setTitle(e.target.value.slice(0, 80))}
                  placeholder="Title"
                />
                <input
                  className="field"
                  value={category}
                  onChange={(e) => setCategory(e.target.value.slice(0, 30))}
                  placeholder="Category (max 30)"
                  maxLength={30}
                />
                <textarea
                  className="field min-h-[88px] resize-y"
                  value={description}
                  onChange={(e) =>
                    setDescription(e.target.value.slice(0, 500))
                  }
                  placeholder="Description (max 500)"
                />
              </div>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2">
          {!editingMeta ? (
            <button
              onClick={() => setEditingMeta(true)}
              className="btn btn-ghost"
            >
              <Pencil size={13} /> Edit
            </button>
          ) : (
            <>
              <button
                onClick={() => {
                  setEditingMeta(false);
                  if (project) {
                    setTitle(project.title);
                    setDescription(project.description);
                    setCategory(project.category);
                  }
                }}
                className="btn btn-ghost"
              >
                Cancel
              </button>
              <button onClick={saveMeta} className="btn btn-primary">
                Save
              </button>
            </>
          )}
          <button
            onClick={() => fileRef.current?.click()}
            className="btn btn-primary"
            disabled={uploading}
          >
            <ImagePlus size={14} />{" "}
            {uploading ? "Uploading…" : "Add image"}
          </button>
        </div>
      </header>

      {loading ? (
        <Grid skeleton />
      ) : images.length === 0 ? (
        <EmptyState onAdd={() => fileRef.current?.click()} />
      ) : (
        <ul className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {images.map((i) => (
            <li key={i.id} className="group">
              <Link
                href={`/studio/${projectId}/${i.id}`}
                className="block glass-thin rounded-2xl overflow-hidden transition hover:-translate-y-0.5"
              >
                <div className="aspect-[4/5] relative bg-graphite">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={i.file_path}
                    alt={i.title || "uploaded image"}
                    className="absolute inset-0 h-full w-full object-cover"
                  />
                  <div className="absolute top-2 right-2">
                    <StatusBadge status={i.current_status} />
                  </div>
                  <button
                    onClick={(e) => {
                      e.preventDefault();
                      removeImage(i.id);
                    }}
                    className="absolute top-2 left-2 opacity-0 group-hover:opacity-100 transition btn btn-ghost p-2"
                    aria-label="Delete image"
                    title="Delete image"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
                <div className="p-3.5">
                  <h3 className="font-display tracking-tight font-medium text-[14.5px] truncate">
                    {i.title || "Untitled"}
                  </h3>
                  <p className="text-bone/55 text-[12.5px] line-clamp-2 mt-0.5">
                    {i.description || "Add a title and description to render."}
                  </p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </StudioShell>
  );
}

function StatusBadge({ status }: { status: string | null }) {
  if (!status)
    return (
      <span className="glass-thin rounded-full px-2 py-0.5 timecode opacity-70">
        no take
      </span>
    );
  if (status === "ready")
    return (
      <span className="glass-thin rounded-full px-2 py-0.5 timecode text-ice flex items-center gap-1">
        <CheckCircle2 size={10} /> ready
      </span>
    );
  if (status === "processing" || status === "pending")
    return (
      <span className="glass-thin rounded-full px-2 py-0.5 timecode text-ember flex items-center gap-1 animate-breathe">
        <Loader2 size={10} className="animate-spin" /> {status}
      </span>
    );
  return (
    <span className="glass-thin rounded-full px-2 py-0.5 timecode">{status}</span>
  );
}

function EmptyState({ onAdd }: { onAdd: () => void }) {
  return (
    <div className="glass-thin rounded-3xl p-12 text-center max-w-2xl mx-auto">
      <h2 className="font-display tracking-tighter text-2xl font-semibold">
        Add your first image.
      </h2>
      <p className="text-bone/60 mt-2 max-w-md mx-auto text-[14px] leading-relaxed">
        Upload a still and CLAUDE_CODE_CLI will turn it into motion. PNG or JPG, up to 12MB.
      </p>
      <button onClick={onAdd} className="btn btn-primary mt-6">
        <ImagePlus size={14} /> Upload image
      </button>
    </div>
  );
}

function Grid({ skeleton }: { skeleton?: boolean }) {
  if (!skeleton) return null;
  return (
    <ul className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
      {Array.from({ length: 6 }).map((_, i) => (
        <li
          key={i}
          className="glass-thin rounded-2xl aspect-[4/5] shimmer"
          aria-hidden
        />
      ))}
    </ul>
  );
}
