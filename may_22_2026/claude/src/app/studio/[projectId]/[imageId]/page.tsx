"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { useParams } from "next/navigation";
import {
  Send,
  Pencil,
  Save,
  X,
  HelpCircle,
  Pin,
  Loader2,
  CheckCircle2,
  Sparkles,
  AlertTriangle,
} from "lucide-react";
import { StudioShell } from "@/components/studio/StudioShell";
import { MediaTile } from "@/components/studio/MediaTile";
import { HelpModal } from "@/components/studio/HelpModal";
import type { ImageRow, TakeRow } from "@/lib/db";

const TAKE_COST = 4;

type EditorData = {
  image: ImageRow;
  takes: TakeRow[];
  current?: TakeRow;
};

export default function EditorPage() {
  const params = useParams<{ projectId: string; imageId: string }>();
  const imageId = Number(params.imageId);
  const projectId = Number(params.projectId);

  const [data, setData] = useState<EditorData | null>(null);
  const [loading, setLoading] = useState(true);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [userPrompt, setUserPrompt] = useState("");
  const [seedSubmitting, setSeedSubmitting] = useState(false);
  const [editingMeta, setEditingMeta] = useState(false);
  const [help, setHelp] = useState(false);

  const [comment, setComment] = useState("");
  const [showConfirm, setShowConfirm] = useState(false);
  const pollRef = useRef<number | null>(null);

  // Hydrate form fields ONLY on first load or when the seed transitions
  // from "no seed" to "has seed" (initial render completes). After that the
  // user owns the form values — polling must not stomp typed-in text.
  const hydratedRef = useRef(false);
  const fetchData = async (): Promise<EditorData> => {
    const r = await fetch(`/api/images/${imageId}`);
    return r.json();
  };
  async function loadFull() {
    const j = await fetchData();
    setData(j);
    if (!hydratedRef.current) {
      setTitle(j.image.title);
      setDescription(j.image.description);
      setUserPrompt(j.image.user_prompt);
      hydratedRef.current = true;
    }
    setLoading(false);
  }
  async function pollStatus() {
    // status-only refresh: never touches the form fields the user is editing
    const j = await fetchData();
    setData(j);
  }

  useEffect(() => {
    loadFull();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [imageId]);

  // Poll while any take is in pending/processing.
  useEffect(() => {
    function start() {
      if (pollRef.current) return;
      pollRef.current = window.setInterval(pollStatus, 1500);
    }
    function stop() {
      if (pollRef.current) {
        clearInterval(pollRef.current);
        pollRef.current = null;
      }
    }
    const active = data?.takes.some(
      (t) => t.status === "pending" || t.status === "processing"
    );
    if (active) start();
    else stop();
    return stop;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data?.takes]);

  const hasSeed = (data?.takes.length ?? 0) > 0;
  const seedReady =
    !!title.trim() && !!description.trim() && !!userPrompt.trim() && !hasSeed;

  async function submitSeed() {
    if (!seedReady || seedSubmitting) return;
    setSeedSubmitting(true);
    // First, persist the metadata + prompt on the image.
    await fetch(`/api/images/${imageId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, description }),
    });
    // Persist user_prompt via a dedicated update — we keep it server-side
    // because comments must thread off the seed prompt.
    await fetch(`/api/images/${imageId}/prompt`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ user_prompt: userPrompt }),
    });
    // Trigger the initial take. user_comment empty → seed = user_prompt.
    await fetch(`/api/images/${imageId}/takes`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ user_comment: "", seed: true }),
    });
    setSeedSubmitting(false);
    pollStatus();
  }

  async function saveMeta() {
    await fetch(`/api/images/${imageId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, description }),
    });
    setEditingMeta(false);
    pollStatus();
  }

  const [insufficientCredits, setInsufficientCredits] = useState(false);
  async function sendComment() {
    if (!comment.trim()) return;
    const r = await fetch(`/api/images/${imageId}/takes`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ user_comment: comment }),
    });
    if (r.status === 402) {
      setInsufficientCredits(true);
      return;
    }
    setComment("");
    setShowConfirm(false);
    pollStatus();
  }

  async function pinTake(takeId: number) {
    await fetch(`/api/images/${imageId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ current_take_id: takeId }),
    });
    pollStatus();
  }

  const currentTake = data?.current;
  const videoSrc =
    currentTake?.status === "ready" ? currentTake.video_path : undefined;
  const processing = data?.takes.some(
    (t) => t.status === "pending" || t.status === "processing"
  );

  const orderedTakes = useMemo(
    () => (data?.takes || []).slice().sort((a, b) => a.id - b.id),
    [data?.takes]
  );

  const currentIndex = useMemo(() => {
    if (!currentTake) return -1;
    return orderedTakes.findIndex((t) => t.id === currentTake.id);
  }, [orderedTakes, currentTake]);

  const videoCaption = currentTake
    ? `take ${String(currentIndex + 1).padStart(2, "0")} · pinned`
    : undefined;

  return (
    <StudioShell
      crumbs={[
        { href: "/studio", label: "All Projects" },
        { href: `/studio/${projectId}`, label: "Project" },
        { label: data?.image.title || "Editor" },
      ]}
    >
      {/* TOP ZONE — side-by-side image + video */}
      <section className="grid lg:grid-cols-2 gap-4 mb-6">
        <MediaTile
          kind="image"
          src={data?.image.file_path}
          label="01 · source"
        />
        <MediaTile
          kind="video"
          src={videoSrc}
          status={
            (currentTake?.status as
              | "pending"
              | "processing"
              | "ready"
              | "failed"
              | null
              | undefined) ?? (processing ? "processing" : null)
          }
          label={
            processing && !videoSrc
              ? "02 · rendering"
              : videoSrc
              ? "02 · take in motion"
              : "02 · waiting"
          }
          caption={videoCaption}
          pinSignal={currentTake?.id ?? null}
        />
      </section>

      {/* MIDDLE ZONE — metadata strip + prompt */}
      <section className="glass-thin rounded-2xl p-5 mb-6">
        <div className="flex items-center justify-between mb-4">
          <p className="timecode opacity-70">image · metadata</p>
          {hasSeed && !editingMeta && (
            <button
              onClick={() => setEditingMeta(true)}
              className="btn btn-ghost"
            >
              <Pencil size={12} /> Edit title & description
            </button>
          )}
          {hasSeed && editingMeta && (
            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  if (data) {
                    setTitle(data.image.title);
                    setDescription(data.image.description);
                  }
                  setEditingMeta(false);
                }}
                className="btn btn-ghost"
              >
                <X size={12} /> Cancel
              </button>
              <button onClick={saveMeta} className="btn btn-primary">
                <Save size={12} /> Save
              </button>
            </div>
          )}
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          <label className="block">
            <span className="text-[11px] timecode opacity-70 mb-1.5 block">
              Title
            </span>
            <input
              className="field"
              value={title}
              onChange={(e) => setTitle(e.target.value.slice(0, 80))}
              disabled={hasSeed && !editingMeta}
              placeholder="e.g. Morning ridge"
            />
          </label>
          <label className="block">
            <span className="text-[11px] timecode opacity-70 mb-1.5 block">
              Description{" "}
              <span className="opacity-50">({description.length}/500)</span>
            </span>
            <input
              className="field"
              value={description}
              onChange={(e) =>
                setDescription(e.target.value.slice(0, 500))
              }
              disabled={hasSeed && !editingMeta}
              placeholder="What's happening in this image?"
            />
          </label>
        </div>

        <div className="mt-4">
          <span className="text-[11px] timecode opacity-70 mb-1.5 flex items-center gap-1.5">
            <Sparkles size={11} className="text-ember" />
            Prompt — initial steering
            {hasSeed && (
              <span className="ml-2 opacity-60">
                · locked after first render — re-prompt via comments
              </span>
            )}
          </span>
          <textarea
            className="field min-h-[88px] resize-y"
            value={userPrompt}
            onChange={(e) => setUserPrompt(e.target.value.slice(0, 1500))}
            disabled={hasSeed}
            placeholder="Describe the motion you want — drift, parallax, weather, lens breathing. Subject identity is preserved."
          />
          {!hasSeed && (
            <div className="mt-3 flex items-center justify-between">
              <p className="timecode opacity-60">
                Cost on submit: <span className="text-ember">4 frames</span>
              </p>
              <button
                onClick={submitSeed}
                disabled={!seedReady || seedSubmitting}
                className="btn btn-primary"
              >
                {seedSubmitting ? (
                  <>
                    <Loader2 size={13} className="animate-spin" /> Submitting…
                  </>
                ) : (
                  <>
                    <Send size={13} /> Render
                  </>
                )}
              </button>
            </div>
          )}
        </div>
      </section>

      {/* BOTTOM ZONE — comments rail (version history) */}
      <section className="glass-thin rounded-2xl p-5">
        <div className="flex items-center justify-between mb-4">
          <p className="timecode opacity-70">comments · takes</p>
          <button
            onClick={() => setHelp(true)}
            className="btn btn-ghost"
            aria-label="How comments work"
          >
            <HelpCircle size={13} /> Help
          </button>
        </div>

        {!hasSeed ? (
          <p className="text-bone/55 text-[13.5px] py-8 text-center">
            Submit your first render to start a version history.
          </p>
        ) : (
          <ol className="space-y-3 mb-5">
            {orderedTakes.map((t, idx) => (
              <li key={t.id}>
                <TakeCard
                  take={t}
                  index={idx}
                  isCurrent={data?.image.current_take_id === t.id}
                  onPin={() => pinTake(t.id)}
                />
              </li>
            ))}
          </ol>
        )}

        {hasSeed && (
          <div className="flex items-start gap-2">
            <textarea
              className="field flex-1 min-h-[58px] resize-y"
              placeholder="Tell CLAUDE_CODE_CLI what to change — softer wind, warmer light, slower drift…"
              value={comment}
              onChange={(e) => setComment(e.target.value.slice(0, 1500))}
            />
            <button
              onClick={() => setShowConfirm(true)}
              className="btn btn-primary"
              disabled={!comment.trim()}
            >
              <Send size={13} /> Send
            </button>
          </div>
        )}
      </section>

      <ConfirmSpendModal
        open={showConfirm}
        cost={TAKE_COST}
        onCancel={() => setShowConfirm(false)}
        onConfirm={sendComment}
      />
      {insufficientCredits && (
        <div
          role="status"
          className="fixed bottom-5 right-5 glass glass-thick rounded-2xl px-4 py-3 max-w-sm fade-in"
        >
          <div className="timecode text-ember mb-1">out of frames</div>
          <p className="text-[13px] text-bone/80 leading-relaxed">
            Top up your balance in Settings to send more comments. Your
            previous takes are safe and you can pin any of them for free.
          </p>
          <button
            onClick={() => setInsufficientCredits(false)}
            className="btn btn-ghost mt-2 text-[12px]"
          >
            Dismiss
          </button>
        </div>
      )}
      <HelpModal open={help} onClose={() => setHelp(false)} />
      {loading && (
        <div className="fixed bottom-5 right-5 timecode opacity-60">
          loading…
        </div>
      )}
    </StudioShell>
  );
}

function TakeCard({
  take,
  index,
  isCurrent,
  onPin,
}: {
  take: TakeRow;
  index: number;
  isCurrent: boolean;
  onPin: () => void;
}) {
  const status = take.status;
  return (
    <div
      className={`rounded-xl border px-4 py-3 transition ${
        isCurrent
          ? "border-ember/40 bg-ember/[0.05]"
          : "border-white/10 bg-white/[0.02]"
      }`}
    >
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-3 min-w-0">
          <span className="timecode opacity-70">
            take {String(index + 1).padStart(2, "0")}
          </span>
          {index === 0 ? (
            <span className="timecode text-ice">seed</span>
          ) : (
            <span className="timecode opacity-50">re-take</span>
          )}
          <span className="timecode opacity-50">
            {new Date(take.created_at.replace(" ", "T") + "Z").toLocaleString([], {
              hour: "2-digit",
              minute: "2-digit",
              month: "short",
              day: "numeric",
            })}
          </span>
          {status === "processing" || status === "pending" ? (
            <span className="timecode text-ember flex items-center gap-1 animate-breathe">
              <Loader2 size={10} className="animate-spin" /> {status}
            </span>
          ) : status === "ready" ? (
            <span className="timecode text-ice flex items-center gap-1">
              <CheckCircle2 size={10} /> ready
            </span>
          ) : null}
          {isCurrent && (
            <span className="timecode text-ember flex items-center gap-1">
              <Pin size={10} /> current
            </span>
          )}
        </div>
        {!isCurrent && status === "ready" && (
          <button onClick={onPin} className="btn btn-ghost text-[12px]">
            <Pin size={11} /> Pin as current
          </button>
        )}
      </div>
      <p className="mt-2 text-[13.5px] text-bone/85 whitespace-pre-wrap">
        {take.user_comment || ""}
      </p>
    </div>
  );
}

function ConfirmSpendModal({
  open,
  cost,
  onCancel,
  onConfirm,
}: {
  open: boolean;
  cost: number;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center scrim p-4"
      role="dialog"
      aria-modal="true"
      onClick={(e) => {
        if (e.target === e.currentTarget) onCancel();
      }}
    >
      <div className="glass glass-thick glass-hairline rounded-3xl w-full max-w-md p-6 fade-in">
        <div className="flex items-start gap-3 mb-4">
          <span className="h-9 w-9 rounded-xl bg-ember/15 border border-ember/40 grid place-items-center">
            <AlertTriangle size={15} className="text-ember" />
          </span>
          <div>
            <p className="timecode opacity-60">confirm spend</p>
            <h3 className="font-display tracking-tight text-xl font-semibold mt-0.5">
              Send this comment for {cost} frames?
            </h3>
          </div>
        </div>
        <p className="text-[13.5px] text-bone/65 mb-5 leading-relaxed">
          Sending will queue a new take and deduct {cost} frames from your
          balance. Your previous takes stay in history — you can pin any of
          them as current later, for free.
        </p>
        <div className="flex justify-end gap-2">
          <button onClick={onCancel} className="btn btn-ghost">
            Cancel
          </button>
          <button onClick={onConfirm} className="btn btn-primary">
            Confirm & send
          </button>
        </div>
      </div>
    </div>
  );
}
