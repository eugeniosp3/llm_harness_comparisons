"use client";
import { useState } from "react";
import { X } from "lucide-react";
import { PROJECT_ICONS } from "@/lib/icons";

export function NewProjectModal({
  open,
  onClose,
  onCreated,
}: {
  open: boolean;
  onClose: () => void;
  onCreated: (id: number) => void;
}) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [icon, setIcon] = useState<string>("sparkles");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  if (!open) return null;

  const canSubmit = title.trim().length > 0 && !busy;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!canSubmit) return;
    setBusy(true);
    setErr("");
    try {
      const r = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, description, category, icon }),
      });
      const data = await r.json();
      if (!r.ok) {
        setErr(data?.error || "Failed.");
        setBusy(false);
        return;
      }
      onCreated(data.id);
    } catch {
      setErr("Network error.");
      setBusy(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center scrim p-4"
      role="dialog"
      aria-modal="true"
      aria-label="New project"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <form
        onSubmit={submit}
        className="glass glass-thick glass-hairline rounded-3xl w-full max-w-lg p-6 fade-in"
      >
        <div className="flex items-center justify-between mb-5">
          <div>
            <p className="timecode opacity-60">new project</p>
            <h2 className="font-display tracking-tighter text-2xl font-semibold mt-1">
              Name your project.
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="btn btn-ghost p-2"
            aria-label="Close"
          >
            <X size={15} />
          </button>
        </div>

        <label className="block mb-3">
          <span className="text-[12px] timecode mb-1.5 block opacity-70">Title</span>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value.slice(0, 80))}
            className="field"
            placeholder="Q3 product drops"
            required
            autoFocus
          />
        </label>

        <label className="block mb-3">
          <span className="text-[12px] timecode mb-1.5 block opacity-70">
            Description{" "}
            <span className="opacity-50">({description.length}/500)</span>
          </span>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value.slice(0, 500))}
            className="field min-h-[88px] resize-y"
            placeholder="What's this project for?"
          />
        </label>

        <label className="block mb-4">
          <span className="text-[12px] timecode mb-1.5 block opacity-70">
            Category{" "}
            <span className="opacity-50">({category.length}/30)</span>
          </span>
          <input
            value={category}
            onChange={(e) => setCategory(e.target.value.slice(0, 30))}
            className="field"
            placeholder="Social, Brand, Personal…"
            maxLength={30}
          />
        </label>

        <div className="mb-5">
          <span className="text-[12px] timecode mb-2 block opacity-70">Icon</span>
          <div className="grid grid-cols-10 gap-1.5">
            {PROJECT_ICONS.map(({ key, Icon, label }) => (
              <button
                key={key}
                type="button"
                onClick={() => setIcon(key)}
                title={label}
                aria-label={label}
                aria-pressed={icon === key}
                className={`h-9 w-9 rounded-lg grid place-items-center border transition ${
                  icon === key
                    ? "bg-ember/15 border-ember/60 text-ember"
                    : "bg-white/[0.03] border-white/10 text-bone/70 hover:text-bone hover:bg-white/[0.06]"
                }`}
              >
                <Icon size={15} />
              </button>
            ))}
          </div>
        </div>

        {err && (
          <div className="text-ember text-[12.5px] mb-3">{err}</div>
        )}

        <div className="flex items-center justify-end gap-2">
          <button type="button" onClick={onClose} className="btn btn-ghost">
            Cancel
          </button>
          <button
            type="submit"
            className="btn btn-primary"
            disabled={!canSubmit}
          >
            {busy ? "Creating…" : "Create project"}
          </button>
        </div>
      </form>
    </div>
  );
}
