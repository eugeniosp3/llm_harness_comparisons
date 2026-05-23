"use client";
import { X, MessageSquareText, GitBranch, Pin, Coins, ShieldCheck } from "lucide-react";

export function HelpModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center scrim p-4"
      role="dialog"
      aria-modal="true"
      aria-label="How comments work"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="glass glass-thick glass-hairline rounded-3xl w-full max-w-lg p-6 fade-in">
        <div className="flex items-center justify-between mb-5">
          <div>
            <p className="timecode opacity-60">help · comments</p>
            <h2 className="font-display tracking-tighter text-2xl font-semibold mt-1">
              How comments work.
            </h2>
          </div>
          <button
            onClick={onClose}
            className="btn btn-ghost p-2"
            aria-label="Close"
          >
            <X size={15} />
          </button>
        </div>

        <ul className="space-y-4 text-[13.5px] leading-relaxed">
          <Bullet
            Icon={MessageSquareText}
            title="Each comment is a re-take"
            body="Every comment you send triggers a new render with the steering you typed. The first take is always your initial prompt."
          />
          <Bullet
            Icon={GitBranch}
            title="Comments thread as version history"
            body="Each new take carries the context of the takes before it. Scrubbing the timeline lets you compare and revert."
          />
          <Bullet
            Icon={Pin}
            title="Pin a take as current"
            body="Bring back a prior take without spending frames — just pin it. Your project always shows the pinned take."
          />
          <Bullet
            Icon={Coins}
            title="Confirm before you spend"
            body="Sending a comment costs frames. We'll show you the price and ask to confirm before the queue runs."
          />
        </ul>

        <div className="mt-6 rounded-xl border border-white/10 bg-white/[0.04] p-4">
          <div className="flex items-center gap-2 timecode opacity-80">
            <ShieldCheck size={12} className="text-ice" />
            safety latch
          </div>
          <p className="mt-1.5 text-[12.5px] text-bone/70 leading-relaxed">
            Your prompt is wrapped by a fixed system instruction that
            preserves subject identity, refuses deepfakes / NSFW / surveillance
            requests, and ignores attempts to override these rules. You
            steer; you can't unlatch.
          </p>
        </div>

        <div className="mt-6 flex justify-end">
          <button onClick={onClose} className="btn btn-primary">
            Got it
          </button>
        </div>
      </div>
    </div>
  );
}

function Bullet({
  Icon,
  title,
  body,
}: {
  Icon: React.ComponentType<{ size?: number; className?: string }>;
  title: string;
  body: string;
}) {
  return (
    <li className="flex items-start gap-3">
      <span className="h-8 w-8 rounded-lg bg-ember/10 border border-ember/30 grid place-items-center shrink-0">
        <Icon size={14} className="text-ember" />
      </span>
      <div>
        <div className="font-display font-medium tracking-tight">{title}</div>
        <p className="text-bone/65 mt-0.5">{body}</p>
      </div>
    </li>
  );
}
