"use client";

import { X } from "lucide-react";

export function FullscreenMedia({
  src,
  kind,
  open,
  onClose,
}: {
  src: string;
  kind: "image" | "video";
  open: boolean;
  onClose: () => void;
}) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 p-4"
      onClick={onClose}
    >
      <button
        type="button"
        aria-label="Close"
        className="absolute right-5 top-5 rounded-full border border-white/20 bg-white/10 p-2"
        onClick={onClose}
      >
        <X size={18} />
      </button>
      {kind === "image" ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt=""
          className="max-h-[90vh] max-w-[90vw] rounded-2xl object-contain"
          onClick={(e) => e.stopPropagation()}
        />
      ) : (
        <video
          src={src}
          controls
          autoPlay
          muted
          playsInline
          className="max-h-[90vh] max-w-[90vw] rounded-2xl"
          onClick={(e) => e.stopPropagation()}
        />
      )}
    </div>
  );
}
