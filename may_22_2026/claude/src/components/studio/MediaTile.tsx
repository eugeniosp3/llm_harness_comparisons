"use client";
import { useEffect, useRef, useState } from "react";
import { Maximize2, Play, X, Loader2, Image as ImageIcon, Pin } from "lucide-react";

type Status = "idle" | "pending" | "processing" | "ready" | "failed" | null;

export function MediaTile({
  kind,
  src,
  status,
  label,
  caption,
  pinSignal,
}: {
  kind: "image" | "video";
  src?: string | null;
  status?: Status;
  label?: string;
  /** Secondary label shown bottom-left, e.g. "take 03 · pinned" */
  caption?: string;
  /** Change this value to flash the tile border (e.g. takeId on pin). */
  pinSignal?: number | string | null;
}) {
  const [full, setFull] = useState(false);
  const [flash, setFlash] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setFull(false);
    }
    if (full) window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [full]);

  // Flash when the pinned take changes.
  const lastSignal = useRef<typeof pinSignal>(pinSignal);
  useEffect(() => {
    if (pinSignal == null) return;
    if (lastSignal.current === pinSignal) return;
    lastSignal.current = pinSignal;
    setFlash(true);
    const t = window.setTimeout(() => setFlash(false), 520);
    return () => window.clearTimeout(t);
  }, [pinSignal]);

  const processing = status === "processing" || status === "pending";
  const interactive = !!src;

  return (
    <>
      <div
        onClick={() => interactive && setFull(true)}
        onKeyDown={(e) => {
          if (!interactive) return;
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            setFull(true);
          }
        }}
        role={interactive ? "button" : undefined}
        tabIndex={interactive ? 0 : -1}
        aria-label={
          interactive ? `Open ${kind} full screen` : `${kind} placeholder`
        }
        className={`glass-thin rounded-2xl overflow-hidden block relative group w-full text-left ring-ember outline-none ${
          interactive ? "cursor-zoom-in" : "cursor-default"
        } ${
          flash
            ? "ring-2 ring-ember/70 transition-shadow duration-500"
            : "transition-shadow duration-500"
        }`}
      >
        <div className="absolute top-2 left-2 timecode opacity-80 z-10">
          {label}
        </div>
        <div className="absolute top-2 right-2 z-10 flex items-center gap-1.5">
          {processing && (
            <span className="glass-thin rounded-full px-2 py-0.5 timecode text-ember flex items-center gap-1 animate-breathe">
              <Loader2 size={10} className="animate-spin" /> processing
            </span>
          )}
          {interactive && (
            <span className="opacity-0 group-hover:opacity-100 transition glass-thin rounded-full p-1.5">
              <Maximize2 size={11} />
            </span>
          )}
        </div>

        {caption && (
          <div className="absolute bottom-2 left-2 z-10 timecode glass-thin rounded-full px-2 py-0.5 flex items-center gap-1">
            {caption.includes("pinned") && (
              <Pin size={10} className="text-ember" />
            )}
            <span>{caption}</span>
          </div>
        )}

        <div className="aspect-video relative bg-graphite">
          {kind === "image" ? (
            src ? (
              <>
                {/* Soft blurred copy underneath to fill any letterbox bars
                    so non-16:9 uploads don't show flat-graphite voids. */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={src}
                  alt=""
                  aria-hidden="true"
                  className="absolute inset-0 w-full h-full object-cover opacity-40 blur-2xl scale-110"
                />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={src}
                  alt={label || "image"}
                  className="absolute inset-0 w-full h-full object-contain"
                />
              </>
            ) : (
              <Placeholder Icon={ImageIcon} text="No image" />
            )
          ) : src && status === "ready" ? (
            <video
              ref={videoRef}
              src={src}
              className="absolute inset-0 w-full h-full object-cover"
              muted
              playsInline
              loop
              autoPlay
            />
          ) : (
            <VideoPlaceholder processing={processing} />
          )}
          {processing && (
            <div className="absolute inset-0 shimmer pointer-events-none" />
          )}
        </div>
      </div>

      {full && src && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${kind} fullscreen view`}
          className="fixed inset-0 z-[60] grid place-items-center p-0"
          onClick={() => setFull(false)}
          style={{
            background: "rgba(0,0,0,0.92)",
          }}
        >
          <button
            aria-label="Close fullscreen"
            className="absolute top-5 right-5 z-10 btn btn-ghost"
            onClick={(e) => {
              e.stopPropagation();
              setFull(false);
            }}
            autoFocus
          >
            <X size={15} />
          </button>
          {kind === "image" ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={src}
              alt={label || "image"}
              className="w-screen h-screen object-contain"
              onClick={(e) => e.stopPropagation()}
            />
          ) : (
            <video
              src={src}
              className="w-screen h-screen object-contain"
              controls
              autoPlay
              loop
              playsInline
              onClick={(e) => e.stopPropagation()}
            />
          )}
        </div>
      )}
    </>
  );
}

function Placeholder({
  Icon,
  text,
}: {
  Icon: React.ComponentType<{ size?: number; className?: string }>;
  text: string;
}) {
  return (
    <div className="absolute inset-0 grid place-items-center text-bone/40">
      <div className="flex flex-col items-center gap-2">
        <Icon size={24} />
        <span className="timecode">{text}</span>
      </div>
    </div>
  );
}

function VideoPlaceholder({ processing }: { processing?: boolean }) {
  return (
    <div className="absolute inset-0 grid place-items-center bg-graphite/80 bg-camo">
      <div className="flex flex-col items-center gap-3 text-bone/55">
        {processing ? (
          <Loader2 size={28} className="animate-spin text-ember" />
        ) : (
          <div className="h-12 w-12 rounded-full border border-white/15 grid place-items-center">
            <Play size={16} className="text-bone/45" />
          </div>
        )}
        <span className="timecode opacity-70">
          {processing ? "rendering motion…" : "video appears here"}
        </span>
      </div>
    </div>
  );
}
