"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, Edit2, Check, X, HelpCircle, Send, Maximize2, Loader2, Lock } from "lucide-react";

interface ImageData {
  id: number;
  title: string;
  description: string;
  image_path: string;
  video_path: string | null;
  prompt: string;
  status: string;
  project_id: number;
}

interface Comment {
  id: number;
  content: string;
  version_number: number;
  created_at: string;
}

const SYSTEM_PROMPT = `Animate this still image into a cinematic scene. Apply subtle camera movement (slow dolly, gentle pan), atmospheric effects (mist, light rays, water motion if applicable), and natural object animation. Maintain the original art style and color palette. Do not generate new subjects, faces, text, or change the composition dramatically. Output a seamless loop-ready video.`;

export default function ImageEditorPage() {
  const params = useParams();
  const projectId = params.projectId as string;
  const imageId = params.imageId as string;

  const [image, setImage] = useState<ImageData | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [editing, setEditing] = useState(false);
  const [editTitle, setEditTitle] = useState("");
  const [editDesc, setEditDesc] = useState("");
  const [newComment, setNewComment] = useState("");
  const [showHelp, setShowHelp] = useState(false);
  const [showImageFullscreen, setShowImageFullscreen] = useState(false);
  const [showVideoFullscreen, setShowVideoFullscreen] = useState(false);
  const [confirmComment, setConfirmComment] = useState(false);

  const fetchData = useCallback(async () => {
    const res = await fetch(`/api/projects/${projectId}/images/${imageId}`);
    const d = await res.json();
    setImage(d.image);
    setComments(d.comments);
    if (!editing) {
      setEditTitle(d.image?.title || "");
      setEditDesc(d.image?.description || "");
    }
  }, [projectId, imageId, editing]);

  useEffect(() => {
    fetchData();
    const iv = setInterval(fetchData, 5000);
    return () => clearInterval(iv);
  }, [fetchData]);

  // ESC key closes any open overlay
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setShowImageFullscreen(false);
        setShowVideoFullscreen(false);
        setShowHelp(false);
        setConfirmComment(false);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  async function saveEdits() {
    await fetch(`/api/projects/${projectId}/images/${imageId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: editTitle, description: editDesc }),
    });
    setEditing(false);
    fetchData();
  }

  async function sendComment() {
    await fetch(`/api/projects/${projectId}/images/${imageId}/comments`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content: newComment }),
    });
    setNewComment("");
    setConfirmComment(false);
    fetchData();
  }

  if (!image) return <div className="flex-1 flex items-center justify-center"><Loader2 size={24} className="animate-spin text-cyan" /></div>;

  return (
    <div className="max-w-5xl mx-auto px-6 py-8">
      {/* Header row with back + title + edit toggle */}
      <div className="flex items-center gap-3 mb-6">
        <Link href={`/studio/projects/${projectId}`} className="p-2 rounded-lg hover:bg-elevated text-text-secondary transition-colors">
          <ArrowLeft size={18} />
        </Link>

        {editing ? (
          <div className="flex flex-col gap-2 flex-1">
            <div className="flex items-center gap-2">
              <input
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                className="flex-1 bg-elevated border border-border rounded-lg px-3 py-1.5 text-sm font-medium outline-none focus:border-cyan"
                placeholder="Title"
              />
              <button onClick={saveEdits} className="p-1.5 rounded-md hover:bg-elevated text-cyan" title="Save"><Check size={16} /></button>
              <button onClick={() => { setEditing(false); setEditTitle(image.title); setEditDesc(image.description); }} className="p-1.5 rounded-md hover:bg-elevated text-text-tertiary" title="Cancel"><X size={16} /></button>
            </div>
            <textarea
              value={editDesc}
              onChange={(e) => setEditDesc(e.target.value)}
              maxLength={500}
              rows={2}
              className="w-full bg-elevated border border-border rounded-lg px-3 py-2 text-sm outline-none focus:border-cyan resize-none"
              placeholder="Description (max 500 chars)"
            />
            <p className="text-xs text-text-tertiary">{editDesc.length}/500</p>
          </div>
        ) : (
          <div className="flex-1 min-w-0 flex items-center gap-2">
            <div className="min-w-0">
              <h1 className="text-xl font-semibold tracking-tight truncate">{image.title}</h1>
              {image.description && <p className="text-text-tertiary text-xs truncate">{image.description}</p>}
            </div>
            <button
              onClick={() => { setEditing(true); setEditTitle(image.title); setEditDesc(image.description); }}
              className="ml-2 flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border text-xs font-medium text-text-secondary hover:border-cyan hover:text-cyan transition-colors"
              title="Edit title & description"
            >
              <Edit2 size={12} />
              Edit
            </button>
          </div>
        )}
      </div>

      {/* Split view */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-8">
        {/* Image */}
        <div className="relative group cursor-zoom-in" onClick={() => setShowImageFullscreen(true)}>
          <div className="glass rounded-xl overflow-hidden aspect-[3/4] md:aspect-square">
            <img src={image.image_path} alt={image.title} className="w-full h-full object-cover transition-transform group-hover:scale-105 duration-500" />
          </div>
          <div className="absolute top-3 right-3 p-1.5 rounded-md bg-black/40 text-white/70 opacity-0 group-hover:opacity-100 transition-opacity">
            <Maximize2 size={14} />
          </div>
          <p className="text-center text-xs text-text-tertiary mt-2">Click to expand</p>
        </div>

        {/* Video */}
        <div className="relative group cursor-pointer" onClick={() => image.video_path && setShowVideoFullscreen(true)}>
          <div className="glass rounded-xl overflow-hidden aspect-[3/4] md:aspect-square flex items-center justify-center">
            {image.status === "generating" ? (
              <div className="flex flex-col items-center gap-3 animate-pulse-glow">
                <div className="w-10 h-10 border-2 border-cyan border-t-transparent rounded-full animate-spin" />
                <p className="text-sm text-text-secondary">Generating video...</p>
                <div className="w-32 h-1 bg-border rounded-full overflow-hidden">
                  <div className="h-full bg-cyan animate-shimmer rounded-full" style={{ width: "60%" }} />
                </div>
              </div>
            ) : image.video_path ? (
              <video src={image.video_path} className="w-full h-full object-cover" muted loop playsInline autoPlay />
            ) : (
              <div className="flex flex-col items-center gap-3 text-text-tertiary">
                <div className="w-16 h-16 rounded-full border-2 border-dashed border-border flex items-center justify-center animate-pulse">
                  <div className="w-3 h-3 rounded-full bg-border" />
                </div>
                <p className="text-sm">Video will appear here</p>
              </div>
            )}
          </div>
          {image.video_path && (
            <div className="absolute top-3 right-3 p-1.5 rounded-md bg-black/40 text-white/70 opacity-0 group-hover:opacity-100 transition-opacity">
              <Maximize2 size={14} />
            </div>
          )}
          <p className="text-center text-xs text-text-tertiary mt-2">
            {image.video_path ? "Click to expand" : "Waiting for generation"}
          </p>
        </div>
      </div>

      {/* Prompt Panel */}
      <div className="glass rounded-xl p-5 mb-8">
        <div className="flex items-center gap-2 mb-3">
          <Lock size={12} className="text-text-tertiary" />
          <p className="text-xs font-mono text-text-tertiary uppercase tracking-wider">Locked System Prompt</p>
        </div>
        <p className="text-sm text-text-secondary bg-elevated p-3 rounded-md font-mono leading-relaxed">{SYSTEM_PROMPT}</p>
        {image.prompt && (
          <div className="mt-4">
            <p className="text-xs font-mono text-text-tertiary uppercase tracking-wider mb-2">User Direction</p>
            <p className="text-sm text-text-secondary bg-elevated p-3 rounded-md font-mono leading-relaxed">{image.prompt}</p>
          </div>
        )}
        <p className="text-xs text-text-tertiary mt-3">
          This system prompt is locked to ensure cinematic, safe outputs. Your direction is appended to guide the generation.
        </p>
      </div>

      {/* Version History */}
      <div className="glass rounded-xl p-5">
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2">
            <h2 className="font-semibold text-sm">Version History</h2>
            <button onClick={() => setShowHelp(true)} className="p-1 rounded-md hover:bg-elevated text-cyan" title="How comments work">
              <HelpCircle size={14} />
            </button>
          </div>
          <span className="text-xs text-text-tertiary font-mono">{comments.length} version{comments.length !== 1 ? "s" : ""}</span>
        </div>

        <div className="relative pl-4 mb-6">
          <div className="absolute left-1.5 top-0 bottom-0 w-px bg-border" />
          {comments.map((c, i) => (
            <div key={c.id} className="relative mb-4 last:mb-0">
              <div className={`absolute -left-2.5 top-1 w-2.5 h-2.5 rounded-full border-2 ${i === 0 ? "border-cyan bg-cyan/20" : "border-border bg-elevated"}`} />
              <div className="bg-elevated rounded-lg p-3 ml-3">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-mono text-cyan">v{c.version_number}</span>
                  <span className="text-xs text-text-tertiary">{new Date(c.created_at).toLocaleDateString()}</span>
                </div>
                <p className="text-sm text-text-secondary">{c.content}</p>
              </div>
            </div>
          ))}
        </div>

        {/* New comment */}
        <div className="flex flex-col gap-2">
          <div className="flex gap-2">
            <input
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter" && newComment.trim()) setConfirmComment(true); }}
              placeholder="Type a change request..."
              className="flex-1 bg-elevated border border-border rounded-lg px-3 py-2.5 text-sm outline-none focus:border-cyan"
            />
            <button
              onClick={() => newComment.trim() && setConfirmComment(true)}
              disabled={!newComment.trim()}
              className="px-4 py-2.5 rounded-lg bg-cyan text-void font-semibold text-sm hover:opacity-90 transition-opacity disabled:opacity-40"
            >
              <Send size={16} />
            </button>
          </div>
          <p className="text-xs text-text-tertiary">Each comment triggers a new video generation. Use wisely.</p>
        </div>
      </div>

      {/* Help Modal */}
      <AnimatePresence>
        {showHelp && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setShowHelp(false)}
          >
            <motion.div
              initial={{ scale: 0.95 }} animate={{ scale: 1 }} exit={{ scale: 0.95 }}
              className="glass-strong rounded-2xl p-6 w-full max-w-md"
              onClick={(e) => e.stopPropagation()}
            >
              <h2 className="text-lg font-semibold mb-4">How Version History Works</h2>
              <div className="space-y-3 text-sm text-text-secondary">
                <p>The first comment is always your initial prompt.</p>
                <p>Every new comment you send creates a new version (v2, v3, ...) and triggers the video to be re-generated with all previous context.</p>
                <p>Think of it as a conversation: each message refines the last, building on everything before it.</p>
                <p>You cannot edit past versions. Title and description can be edited anytime without regenerating.</p>
              </div>
              <button
                onClick={() => setShowHelp(false)}
                className="mt-6 w-full py-2.5 rounded-lg bg-cyan text-void font-semibold text-sm hover:opacity-90 transition-opacity"
              >
                Got it
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Confirm Comment Modal */}
      <AnimatePresence>
        {confirmComment && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setConfirmComment(false)}
          >
            <motion.div
              initial={{ scale: 0.95 }} animate={{ scale: 1 }} exit={{ scale: 0.95 }}
              className="glass-strong rounded-2xl p-6 w-full max-w-sm"
              onClick={(e) => e.stopPropagation()}
            >
              <h2 className="text-lg font-semibold mb-2">Confirm Re-generation</h2>
              <p className="text-sm text-text-secondary mb-6">
                This will trigger a new video generation using this comment as context. Your current video will be replaced.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => setConfirmComment(false)}
                  className="flex-1 py-2.5 rounded-lg border border-border text-sm font-medium hover:bg-elevated transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={sendComment}
                  className="flex-1 py-2.5 rounded-lg bg-cyan text-void font-semibold text-sm hover:opacity-90 transition-opacity"
                >
                  Generate
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Fullscreen Image */}
      <AnimatePresence>
        {showImageFullscreen && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4"
            onClick={() => setShowImageFullscreen(false)}
          >
            <img src={image.image_path} alt={image.title} className="max-w-full max-h-full object-contain rounded-lg" />
            <p className="absolute bottom-6 text-text-tertiary text-xs">ESC or click to close</p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Fullscreen Video */}
      <AnimatePresence>
        {showVideoFullscreen && image.video_path && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4"
            onClick={() => setShowVideoFullscreen(false)}
          >
            <video src={image.video_path} className="max-w-full max-h-full rounded-lg" muted loop playsInline autoPlay />
            <p className="absolute bottom-6 text-text-tertiary text-xs">ESC or click to close</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
