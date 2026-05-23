"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ConfirmModal } from "@/components/ConfirmModal";
import { CreditsBadge } from "@/components/CreditsBadge";
import { FullscreenMedia } from "@/components/FullscreenMedia";
import { GlassPanel } from "@/components/GlassPanel";
import { CREDITS_PER_RENDER, SYSTEM_PROMPT } from "@/lib/constants";
import type { CommentRow, ImageRow, ProjectRow } from "@/lib/db";

export function ImageEditorClient({
  project,
  initialImage,
  initialComments,
  initialCredits,
}: {
  project: ProjectRow;
  initialImage: ImageRow;
  initialComments: CommentRow[];
  initialCredits: number;
}) {
  const router = useRouter();
  const [image, setImage] = useState(initialImage);
  const [comments, setComments] = useState(initialComments);
  const [credits, setCredits] = useState(initialCredits);
  const [title, setTitle] = useState(initialImage.title);
  const [description, setDescription] = useState(initialImage.description);
  const [userPrompt, setUserPrompt] = useState(
    initialImage.user_prompt ||
      "Slow parallax drift, soft light bloom, subtle fabric motion in the breeze.",
  );
  const [editingMeta, setEditingMeta] = useState(false);
  const [commentDraft, setCommentDraft] = useState("");
  const [helpOpen, setHelpOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [error, setError] = useState("");
  const [fullscreen, setFullscreen] = useState<"image" | "video" | null>(null);

  useEffect(() => {
    if (image.status !== "processing") return;

    const timer = window.setInterval(async () => {
      const [iRes, cRes] = await Promise.all([
        fetch(`/api/images/${image.id}`),
        fetch(`/api/images/${image.id}/comments`),
      ]);
      if (iRes.ok) {
        const next = (await iRes.json()) as ImageRow;
        setImage(next);
        if (next.status !== "processing") router.refresh();
      }
      if (cRes.ok) setComments(await cRes.json());
    }, 800);

    return () => window.clearInterval(timer);
  }, [image.id, image.status, router]);

  async function generate() {
    setError("");
    const res = await fetch(`/api/images/${image.id}/generate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, description, user_prompt: userPrompt }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error ?? "Generation failed");
      if (typeof data.credits_balance === "number") setCredits(data.credits_balance);
      return;
    }
    setImage(data);
    if (typeof data.credits_balance === "number") setCredits(data.credits_balance);
    const cRes = await fetch(`/api/images/${image.id}/comments`);
    if (cRes.ok) setComments(await cRes.json());
    router.refresh();
  }

  async function saveMeta() {
    const res = await fetch(`/api/images/${image.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, description }),
    });
    if (res.ok) {
      setImage(await res.json());
      setEditingMeta(false);
      router.refresh();
    }
  }

  async function submitComment() {
    setError("");
    const res = await fetch(`/api/images/${image.id}/comments`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ body: commentDraft, confirmed: true }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error ?? "Re-render failed");
      if (typeof data.credits_balance === "number") setCredits(data.credits_balance);
      return;
    }
    setComments(data.comments ?? data);
    if (typeof data.credits_balance === "number") setCredits(data.credits_balance);
    setCommentDraft("");
    setConfirmOpen(false);
    setImage((prev) => ({ ...prev, status: "processing", video_path: null }));
    router.refresh();
  }

  const locked = Boolean(image.locked);
  const canSubmit =
    !locked &&
    title.trim() &&
    description.trim() &&
    userPrompt.trim() &&
    image.status !== "processing" &&
    credits >= CREDITS_PER_RENDER;

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">
            {title || "Image editor"}
          </h1>
          <p className="mt-1 text-sm text-zinc-500">{project.title}</p>
        </div>
        <CreditsBadge balance={credits} />
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <button
          type="button"
          onClick={() => setFullscreen("image")}
          className="overflow-hidden rounded-3xl border border-white/10"
          aria-label="View uploaded image fullscreen"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={image.image_path}
            alt={title || "Uploaded image"}
            className="aspect-[4/3] w-full object-cover"
          />
        </button>

        <button
          type="button"
          onClick={() => image.video_path && setFullscreen("video")}
          className="relative overflow-hidden rounded-3xl border border-white/10 bg-black/40"
          aria-label="View generated video fullscreen"
        >
          {image.status === "ready" && image.video_path ? (
            <video
              src={image.video_path}
              muted
              loop
              playsInline
              className="aspect-[4/3] w-full object-cover"
            />
          ) : (
            <div
              className={`flex aspect-[4/3] items-center justify-center text-sm text-zinc-300 ${image.status === "processing" ? "processing-pulse" : ""}`}
            >
              {image.status === "processing"
                ? "Rendering motion from your upload…"
                : "Video preview will appear here"}
            </div>
          )}
        </button>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_.85fr]">
        <GlassPanel>
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-xl font-semibold">Image details</h2>
            {locked ? (
              <button
                type="button"
                onClick={() => (editingMeta ? saveMeta() : setEditingMeta(true))}
                className="rounded-full border border-white/15 px-3 py-1 text-xs"
              >
                {editingMeta ? "Save" : "Edit"}
              </button>
            ) : null}
          </div>

          <div className="mt-5 space-y-4">
            <label className="block text-sm">
              <span className="mb-2 block text-zinc-400">Title</span>
              <input
                className="field"
                value={title}
                readOnly={locked && !editingMeta}
                disabled={locked && !editingMeta}
                onChange={(e) => setTitle(e.target.value)}
              />
            </label>
            <label className="block text-sm">
              <span className="mb-2 block text-zinc-400">
                Description (500 chars)
              </span>
              <textarea
                className="field"
                rows={3}
                maxLength={500}
                value={description}
                readOnly={locked && !editingMeta}
                disabled={locked && !editingMeta}
                onChange={(e) => setDescription(e.target.value)}
              />
            </label>

            <label className="block text-sm">
              <span className="mb-2 block text-zinc-400">Motion prompt</span>
              <textarea
                className="field"
                rows={4}
                value={userPrompt}
                readOnly={locked}
                disabled={locked}
                onChange={(e) => setUserPrompt(e.target.value)}
              />
            </label>

            <div className="rounded-2xl border border-white/10 bg-black/20 p-4 text-sm text-zinc-400">
              <p className="text-zinc-300">System prompt (locked)</p>
              <p className="mt-3 leading-relaxed">{SYSTEM_PROMPT}</p>
            </div>

            {!locked ? (
              <button
                type="button"
                disabled={!canSubmit}
                onClick={generate}
                className="w-full rounded-2xl bg-[#e08a2e] py-3 text-sm font-medium text-black disabled:opacity-40"
              >
                Generate video · {CREDITS_PER_RENDER} credits
              </button>
            ) : null}

            {error ? <p className="text-sm text-red-400">{error}</p> : null}
            {credits < CREDITS_PER_RENDER ? (
              <p className="text-sm text-amber-400">
                Not enough credits. Add more in Settings.
              </p>
            ) : null}
          </div>
        </GlassPanel>

        <GlassPanel>
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">Version comments</h2>
            <button
              type="button"
              onClick={() => setHelpOpen(true)}
              className="rounded-full border border-[#e08a2e]/40 px-3 py-1 text-xs text-[#e08a2e]"
            >
              HELP
            </button>
          </div>

          <div className="mt-5 max-h-72 space-y-3 overflow-y-auto">
            {comments.map((comment) => (
              <div
                key={comment.id}
                className="rounded-2xl border border-white/10 bg-black/20 p-3"
              >
                <p className="text-xs uppercase tracking-wider text-zinc-500">
                  v{comment.version}
                </p>
                <p className="mt-2 text-sm leading-relaxed">{comment.body}</p>
              </div>
            ))}
            {!comments.length ? (
              <p className="text-sm text-zinc-400">
                First version will be created when you generate.
              </p>
            ) : null}
          </div>

          {locked ? (
            <div className="mt-5 space-y-3">
              <textarea
                className="field"
                rows={3}
                placeholder="Describe the change for the next render…"
                value={commentDraft}
                onChange={(e) => setCommentDraft(e.target.value)}
              />
              <button
                type="button"
                disabled={
                  !commentDraft.trim() ||
                  image.status === "processing" ||
                  credits < CREDITS_PER_RENDER
                }
                onClick={() => setConfirmOpen(true)}
                className="w-full rounded-2xl border border-white/15 py-3 text-sm disabled:opacity-40"
              >
                Send comment & re-render · {CREDITS_PER_RENDER} credits
              </button>
            </div>
          ) : null}

          {image.generation_context ? (
            <details className="mt-4 rounded-2xl border border-white/10 p-3 text-xs text-zinc-500">
              <summary className="cursor-pointer">Latest generation context</summary>
              <pre className="mt-2 whitespace-pre-wrap">{image.generation_context}</pre>
            </details>
          ) : null}
        </GlassPanel>
      </div>

      <FullscreenMedia
        open={fullscreen === "image"}
        kind="image"
        src={image.image_path}
        onClose={() => setFullscreen(null)}
      />
      {image.video_path ? (
        <FullscreenMedia
          open={fullscreen === "video"}
          kind="video"
          src={image.video_path}
          onClose={() => setFullscreen(null)}
        />
      ) : null}

      {helpOpen ? (
        <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/70 p-4">
          <GlassPanel className="max-w-lg">
            <h3 className="text-2xl font-semibold">How comments work</h3>
            <p className="mt-4 text-sm leading-relaxed text-zinc-400">
              Lumina turns your uploaded stills into ambient video loops for
              backgrounds and content calendars. Your first comment is always the
              initial motion prompt when you generate. After that, each comment
              becomes a new version with full history context.
            </p>
            <p className="mt-3 text-sm leading-relaxed text-zinc-400">
              Title and description can be edited via Edit and do not change the
              render. Each re-render costs {CREDITS_PER_RENDER} credits and asks
              for confirmation first.
            </p>
            <button
              type="button"
              onClick={() => setHelpOpen(false)}
              className="mt-6 rounded-2xl bg-[#e08a2e] px-4 py-2 text-sm font-medium text-black"
            >
              Got it
            </button>
          </GlassPanel>
        </div>
      ) : null}

      <ConfirmModal
        open={confirmOpen}
        title="Re-render this video?"
        body={`This comment becomes version ${comments.length + 1} and triggers a new render using all prior versions as context. ${CREDITS_PER_RENDER} credits will be charged.`}
        confirmLabel="Re-render"
        onConfirm={submitComment}
        onCancel={() => setConfirmOpen(false)}
      />
    </>
  );
}
