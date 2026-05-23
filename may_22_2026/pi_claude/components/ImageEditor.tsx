'use client';
import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ChevronDown, ChevronUp, Edit3, HelpCircle, Maximize2, Play, Send, X } from 'lucide-react';
import { Modal } from './Modal';

type Img = {
  id: string;
  title: string;
  description: string | null;
  source_path: string;
  video_path: string | null;
  current_version_id: string | null;
  status: 'idle' | 'queued' | 'processing' | 'done' | 'failed';
};
type Comment = {
  id: string;
  body: string;
  is_initial: number;
  version_label: string;
  video_path: string | null;
  rendered_prompt: string | null;
  created_at: number;
};

export function ImageEditor({
  image: initialImage,
  comments: initialComments,
}: {
  image: Img;
  comments: Comment[];
}) {
  const [image, setImage] = useState<Img>(initialImage);
  const [comments, setComments] = useState<Comment[]>(initialComments);
  const [title, setTitle] = useState(image.title);
  const [description, setDescription] = useState(image.description || '');
  const [prompt, setPrompt] = useState('');
  const [systemOpen, setSystemOpen] = useState(false);
  const [editingMeta, setEditingMeta] = useState(false);
  const [draft, setDraft] = useState('');
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [fullscreen, setFullscreen] = useState<null | { kind: 'image' | 'video'; src: string }>(null);
  const [activeVersion, setActiveVersion] = useState<Comment | null>(
    initialComments.find((c) => c.id === initialImage.current_version_id) || null,
  );

  const router = useRouter();
  const pollRef = useRef<NodeJS.Timeout | null>(null);

  const hasInitial = comments.length > 0;
  const busy = image.status === 'queued' || image.status === 'processing';

  // Poll when busy
  useEffect(() => {
    if (!busy) {
      if (pollRef.current) clearInterval(pollRef.current);
      pollRef.current = null;
      return;
    }
    pollRef.current = setInterval(async () => {
      const r = await fetch(`/api/images/${image.id}`, { cache: 'no-store' });
      const j = await r.json();
      if (j.image) {
        setImage(j.image);
        setComments(j.comments);
        if (j.image.current_version_id) {
          const cv = j.comments.find((c: Comment) => c.id === j.image.current_version_id);
          if (cv) setActiveVersion(cv);
        }
      }
    }, 1500);
    return () => {
      if (pollRef.current) clearInterval(pollRef.current);
    };
  }, [busy, image.id]);

  // Listen for help signal so the rail button works from here too
  useEffect(() => {
    function h() {
      // Help modal mounts on the page already
    }
    return h;
  }, []);

  async function submitInitial() {
    if (!hasInitial && prompt.trim().length === 0) return;
    setConfirmOpen(false);
    // First, sync title/description (in case user edited)
    await fetch(`/api/images/${image.id}`, {
      method: 'PATCH',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ title, description }),
    });
    // Then create initial comment
    const r = await fetch(`/api/images/${image.id}/comments`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ body: prompt }),
    });
    const j = await r.json();
    if (!r.ok) {
      alert(j?.error || 'Could not start');
      return;
    }
    setPrompt('');
    // refresh
    const f = await fetch(`/api/images/${image.id}`, { cache: 'no-store' });
    const fj = await f.json();
    setImage(fj.image);
    setComments(fj.comments);
  }

  async function sendRefinement() {
    if (draft.trim().length === 0) return;
    if (busy) {
      alert('A generation is already in flight. Wait for it to finish.');
      return;
    }
    setConfirmOpen(false);
    const r = await fetch(`/api/images/${image.id}/comments`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ body: draft }),
    });
    const j = await r.json();
    if (!r.ok) {
      alert(j?.error || 'Could not send');
      return;
    }
    setDraft('');
    const f = await fetch(`/api/images/${image.id}`, { cache: 'no-store' });
    const fj = await f.json();
    setImage(fj.image);
    setComments(fj.comments);
  }

  async function saveMeta() {
    await fetch(`/api/images/${image.id}`, {
      method: 'PATCH',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ title, description }),
    });
    setEditingMeta(false);
    router.refresh();
  }

  const validInitial = title.trim().length > 0 && description.length <= 500 && prompt.trim().length >= 4;

  // What plays on the right tile
  const activeVideo = activeVersion?.video_path || image.video_path;

  return (
    <div className="grid lg:grid-cols-2 gap-5">
      {/* Source */}
      <div>
        <div className="telemetry mb-2" style={{ color: 'var(--ink-dim)' }}>SOURCE IMAGE · tap to fullscreen</div>
        <button
          className="card overflow-hidden w-full aspect-[4/3] block group relative"
          onClick={() => setFullscreen({ kind: 'image', src: image.source_path })}
        >
          <div
            className="absolute inset-0 bg-cover bg-center"
            style={{ backgroundImage: `url('${image.source_path}')` }}
          />
          <span className="absolute right-2 bottom-2 telemetry opacity-70 group-hover:opacity-100" style={{ color: '#fff' }}>
            <Maximize2 size={12} className="inline mr-1" /> open
          </span>
        </button>
      </div>

      {/* Generated video */}
      <div>
        <div className="telemetry mb-2 flex items-center justify-between" style={{ color: 'var(--ink-dim)' }}>
          <span>GENERATED LOOP · tap to fullscreen</span>
          <span>{statusLabel(image.status)}</span>
        </div>
        <button
          className="card overflow-hidden w-full aspect-[4/3] block relative"
          onClick={() => activeVideo && setFullscreen({ kind: 'video', src: activeVideo })}
          disabled={!activeVideo}
        >
          {busy ? (
            <div className="absolute inset-0 shimmer-loop flex items-center justify-center">
              <div className="text-center">
                <div className="telemetry mb-2" style={{ color: '#ffb892' }}>
                  ● {image.status === 'queued' ? 'queued' : 'rendering motion'}
                </div>
                <div className="font-display text-xl" style={{ letterSpacing: '-0.01em' }}>
                  composing your loop…
                </div>
                <div className="telemetry mt-2 animate-pulseSoft" style={{ color: 'var(--ink-dim)' }}>
                  ~6s on the demo pipeline
                </div>
              </div>
            </div>
          ) : activeVideo ? (
            <video
              src={activeVideo}
              autoPlay
              muted
              playsInline
              loop
              className="absolute inset-0 w-full h-full object-cover"
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center" style={{ background: 'var(--graphite)' }}>
              <div className="text-center">
                <div className="telemetry mb-2" style={{ color: 'var(--ink-dim)' }}>● idle</div>
                <div className="font-display text-xl" style={{ letterSpacing: '-0.01em' }}>
                  no version yet
                </div>
                <div className="telemetry mt-2" style={{ color: 'var(--ink-dim)' }}>
                  write a prompt below to render the first one
                </div>
              </div>
            </div>
          )}
        </button>
      </div>

      {/* Setup form */}
      <div className="lg:col-span-2 card p-5">
        {!hasInitial ? (
          <>
            <div className="telemetry mb-3" style={{ color: 'var(--ink-dim)' }}>INITIAL SETUP — all fields required</div>
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="label">Title</label>
                <input className="input" value={title} maxLength={120} onChange={(e) => setTitle(e.target.value)} />
              </div>
              <div>
                <label className="label">Description (≤500)</label>
                <input className="input" value={description} maxLength={500} onChange={(e) => setDescription(e.target.value)} />
                <div className="counter mt-1 text-right">{description.length}/500</div>
              </div>
            </div>
            <div className="mt-4">
              <label className="label">Prompt — describe the motion you want</label>
              <textarea
                className="textarea"
                value={prompt}
                maxLength={1500}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Slow drift through the clouds, faint parallax, color story unchanged."
              />
              <div className="counter mt-1 text-right">{prompt.length}/1500</div>
            </div>

            <div className="mt-4">
              <button
                type="button"
                className="btn btn-ghost text-[12px]"
                onClick={() => setSystemOpen((s) => !s)}
              >
                {systemOpen ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                System prompt (read-only)
              </button>
              {systemOpen && <SystemPromptPanel />}
            </div>

            <div className="mt-5 flex items-center justify-between gap-3 flex-wrap">
              <div className="telemetry" style={{ color: 'var(--ink-dim)' }}>
                Submit locks the initial prompt. Title & description stay editable after.
              </div>
              <button
                className="btn btn-primary"
                disabled={!validInitial}
                onClick={() => setConfirmOpen(true)}
              >
                <Play size={14} /> Submit & render
              </button>
            </div>
          </>
        ) : (
          <>
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <div>
                <div className="telemetry" style={{ color: 'var(--ink-dim)' }}>IMAGE METADATA</div>
                <h2 className="font-display text-2xl tracking-tight mt-1" style={{ letterSpacing: '-0.01em' }}>
                  {editingMeta ? (
                    <input className="input" value={title} maxLength={120} onChange={(e) => setTitle(e.target.value)} />
                  ) : (
                    title
                  )}
                </h2>
                <div className="mt-2 max-w-prose text-[14px]" style={{ color: 'var(--ink-dim)' }}>
                  {editingMeta ? (
                    <textarea
                      className="textarea"
                      value={description}
                      maxLength={500}
                      onChange={(e) => setDescription(e.target.value)}
                    />
                  ) : (
                    description || 'No description.'
                  )}
                </div>
              </div>
              <div className="flex gap-2">
                {!editingMeta ? (
                  <button className="btn" onClick={() => setEditingMeta(true)}>
                    <Edit3 size={13} /> Edit title / description
                  </button>
                ) : (
                  <>
                    <button className="btn btn-ghost" onClick={() => {
                      setEditingMeta(false);
                      setTitle(image.title); setDescription(image.description || '');
                    }}>Cancel</button>
                    <button className="btn btn-primary" onClick={saveMeta}>Save</button>
                  </>
                )}
              </div>
            </div>
            <div className="mt-3 telemetry" style={{ color: 'var(--ink-dim)' }}>
              The original prompt is locked. Refinements happen through comments below.
            </div>
          </>
        )}
      </div>

      {/* Conversation / Version history */}
      {hasInitial && (
        <div className="lg:col-span-2 card p-5">
          <div className="flex items-center justify-between mb-3">
            <div className="telemetry" style={{ color: 'var(--ink-dim)' }}>VERSION HISTORY</div>
            <button
              className="btn btn-ghost text-[12px]"
              onClick={() => window.dispatchEvent(new CustomEvent('ferrotype:help'))}
            >
              <HelpCircle size={13} /> Help
            </button>
          </div>

          <div className="space-y-2">
            {comments.map((c) => (
              <VersionRow
                key={c.id}
                comment={c}
                active={activeVersion?.id === c.id}
                onPlay={() => setActiveVersion(c)}
              />
            ))}
          </div>

          <div className="mt-4 rounded-xl hairline p-3" style={{ background: 'var(--graphite)' }}>
            <label className="label">Refine — type a comment to regenerate</label>
            <textarea
              className="textarea"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              maxLength={1500}
              placeholder="Add a touch more drift, push the highlights cooler."
              disabled={busy}
            />
            <div className="mt-2 flex items-center justify-between gap-3 flex-wrap">
              <div className="counter">{draft.length}/1500</div>
              <button
                className="btn btn-primary"
                disabled={draft.trim().length === 0 || busy}
                onClick={() => setConfirmOpen(true)}
              >
                <Send size={13} /> {busy ? 'in flight…' : 'Send & regenerate'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirm regenerate modal */}
      <Modal
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title={hasInitial ? 'Send & regenerate?' : 'Submit & render?'}
        size="sm"
      >
        <p className="text-[14px]" style={{ color: 'var(--ink-dim)' }}>
          {hasInitial
            ? 'This queues a new version. Comments are version history — your previous renders stay playable.'
            : 'This locks the initial prompt and starts your first render. Title and description will remain editable.'}
        </p>
        <p className="telemetry mt-2" style={{ color: 'var(--ink-dim)' }}>1 credit will be used.</p>
        <div className="mt-5 flex justify-end gap-2">
          <button className="btn btn-ghost" onClick={() => setConfirmOpen(false)}>Cancel</button>
          <button className="btn btn-primary" onClick={hasInitial ? sendRefinement : submitInitial}>
            <Send size={13} /> Confirm
          </button>
        </div>
      </Modal>

      {/* Fullscreen viewer */}
      {fullscreen && (
        <div
          className="fixed inset-0 z-[90] flex items-center justify-center p-4"
          style={{ background: 'rgba(2,2,4,0.85)', backdropFilter: 'blur(10px)' }}
          onClick={() => setFullscreen(null)}
        >
          <button
            className="absolute top-4 right-4 btn btn-ghost"
            onClick={() => setFullscreen(null)}
            aria-label="Close fullscreen"
          >
            <X size={14} /> Close (esc)
          </button>
          {fullscreen.kind === 'image' ? (
            <img src={fullscreen.src} alt="" className="max-w-full max-h-full object-contain" />
          ) : (
            <video src={fullscreen.src} autoPlay muted loop playsInline className="max-w-full max-h-full object-contain" />
          )}
        </div>
      )}
    </div>
  );
}

function VersionRow({
  comment: c,
  active,
  onPlay,
}: {
  comment: Comment;
  active: boolean;
  onPlay: () => void;
}) {
  const [open, setOpen] = useState(false);
  const ready = !!c.video_path;
  return (
    <div
      className="p-3 rounded-lg"
      style={{
        background: active ? 'rgba(94,227,211,0.08)' : 'var(--graphite)',
        border: active ? '1px solid rgba(94,227,211,0.4)' : '1px solid var(--line)',
      }}
    >
      <div className="flex items-start gap-3">
        <div
          className="telemetry pt-1 w-12 shrink-0"
          style={{ color: active ? '#5ee3d3' : 'var(--ink-dim)' }}
        >
          {c.version_label}
        </div>
        <div className="min-w-0 flex-1">
          <div className="text-[14px] break-words">{c.body}</div>
          <div className="telemetry mt-1 flex items-center gap-3 flex-wrap" style={{ color: 'var(--ink-dim)' }}>
            <span>{new Date(c.created_at).toLocaleString()}</span>
            <span>·</span>
            <span>{c.is_initial ? 'initial prompt' : 'refinement'}</span>
            {c.rendered_prompt && (
              <button
                type="button"
                onClick={() => setOpen((s) => !s)}
                className="underline-offset-2 hover:underline"
                style={{ color: 'var(--ink-dim)' }}
                title="Show the chained prompt + system prompt that this version would send to the model"
              >
                {open ? '− hide model context' : '+ show model context'}
              </button>
            )}
          </div>
        </div>
        {ready ? (
          <button
            className="btn btn-ghost text-[12px] py-1 px-2"
            onClick={onPlay}
            title="Play this version"
          >
            <Play size={12} /> {active ? 'playing' : 'play'}
          </button>
        ) : (
          <span className="telemetry py-1 px-2" style={{ color: '#ffb892' }}>● rendering…</span>
        )}
      </div>
      {open && c.rendered_prompt && (
        <pre
          className="mt-3 p-3 rounded-lg whitespace-pre-wrap text-[12px] leading-[1.55] font-mono"
          style={{ background: '#0d0d10', border: '1px solid var(--line)', color: 'var(--ink-dim)', maxHeight: 320, overflow: 'auto' }}
        >
          {c.rendered_prompt}
        </pre>
      )}
    </div>
  );
}

function statusLabel(s: string) {
  const map: Record<string, string> = {
    idle: '● idle',
    queued: '● queued',
    processing: '● rendering…',
    done: '● ready',
    failed: '● failed',
  };
  return map[s] || s;
}

function SystemPromptPanel() {
  // Render the constant by fetching it from the server to keep authority server-side.
  const [text, setText] = useState<string>('Loading…');
  useEffect(() => {
    fetch('/api/system-prompt', { cache: 'force-cache' })
      .then((r) => r.json())
      .then((j) => setText(j.prompt))
      .catch(() => setText('System prompt unavailable.'));
  }, []);
  return (
    <pre
      className="mt-3 p-3 rounded-lg whitespace-pre-wrap text-[12.5px] leading-[1.55] font-mono"
      style={{ background: '#0d0d10', border: '1px solid var(--line)', color: 'var(--ink-dim)' }}
    >
      {text}
    </pre>
  );
}
