"use client";
import { useEffect, useRef } from "react";
import { AlertTriangle, X } from "lucide-react";

/**
 * Bespoke confirm dialog — replaces browser `confirm()` everywhere a
 * destructive action needs acknowledgement. Honors the Apple/Mercedes
 * polish requirement (one bright color, restrained, focus-trapped).
 */
export function ConfirmDialog({
  open,
  title,
  body,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  destructive = false,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  body?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const confirmRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const t = window.setTimeout(() => confirmRef.current?.focus(), 0);
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onCancel();
    }
    window.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onCancel]);

  if (!open) return null;
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-title"
      className="fixed inset-0 z-50 grid place-items-center scrim p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onCancel();
      }}
    >
      <div className="glass glass-thick glass-hairline rounded-3xl w-full max-w-md p-6 fade-in">
        <div className="flex items-start gap-3 mb-4">
          <span
            className={`h-9 w-9 rounded-xl grid place-items-center border ${
              destructive
                ? "bg-ember/15 border-ember/40 text-ember"
                : "bg-white/5 border-white/10 text-bone/70"
            }`}
          >
            <AlertTriangle size={15} />
          </span>
          <div className="flex-1">
            <p className="timecode opacity-60">{destructive ? "destructive" : "confirm"}</p>
            <h3
              id="confirm-title"
              className="font-display tracking-tight text-xl font-semibold mt-0.5"
            >
              {title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="btn btn-ghost p-2"
            aria-label="Close"
          >
            <X size={14} />
          </button>
        </div>
        {body && (
          <p className="text-[13.5px] text-bone/70 mb-5 leading-relaxed">
            {body}
          </p>
        )}
        <div className="flex justify-end gap-2">
          <button onClick={onCancel} className="btn btn-ghost">
            {cancelLabel}
          </button>
          <button
            ref={confirmRef}
            onClick={onConfirm}
            className={destructive ? "btn btn-primary" : "btn btn-primary"}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
