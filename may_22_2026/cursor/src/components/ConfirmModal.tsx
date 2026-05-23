"use client";

import { GlassPanel } from "./GlassPanel";

export function ConfirmModal({
  open,
  title,
  body,
  confirmLabel = "Confirm",
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  body: string;
  confirmLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4">
      <GlassPanel className="max-w-md">
        <h3 className="text-xl font-semibold">{title}</h3>
        <p className="mt-3 text-sm leading-relaxed text-zinc-400">{body}</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={onConfirm}
            className="rounded-2xl bg-[#e08a2e] px-4 py-2 text-sm font-medium text-black"
          >
            {confirmLabel}
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="rounded-2xl border border-white/15 px-4 py-2 text-sm"
          >
            Cancel
          </button>
        </div>
      </GlassPanel>
    </div>
  );
}
