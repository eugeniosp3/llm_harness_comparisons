"use client";
import { useState } from "react";
import { ArrowRight, Check, AlertCircle } from "lucide-react";

type State = "idle" | "loading" | "ok" | "err";

export function WaitlistForm({ source = "landing" }: { source?: string }) {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<State>("idle");
  const [message, setMessage] = useState<string>("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (state === "loading") return;
    setState("loading");
    setMessage("");
    try {
      const res = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, source }),
      });
      const data = await res.json();
      if (!res.ok) {
        setState("err");
        setMessage(data?.error || "Something went wrong.");
        return;
      }
      setState("ok");
      const pos = typeof data?.position === "number" ? data.position : null;
      const cohort = typeof data?.cohortSize === "number" ? data.cohortSize : null;
      if (data?.dedup) {
        setMessage(
          pos
            ? `Already on the list — you're #${pos} of ${cohort ?? "—"}.`
            : "You're already on the list."
        );
      } else if (pos) {
        setMessage(
          cohort
            ? `You're #${pos} of ${cohort} in cohort 01.`
            : `You're #${pos} in cohort 01.`
        );
      } else {
        setMessage("You're on the list. We'll be in touch.");
      }
      setEmail("");
    } catch {
      setState("err");
      setMessage("Network error. Try again.");
    }
  }

  return (
    <form onSubmit={submit} className="w-full max-w-md">
      <div className="flex items-stretch gap-2">
        <input
          type="email"
          required
          autoComplete="email"
          placeholder="you@studio.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="field flex-1"
          aria-label="Email address"
          disabled={state === "loading"}
        />
        <button
          type="submit"
          className="btn btn-primary"
          disabled={state === "loading"}
        >
          {state === "loading" ? "…" : "Request invite"}
          {state !== "loading" && <ArrowRight size={14} />}
        </button>
      </div>
      <div className="mt-2 min-h-[18px] text-[12px]">
        {state === "ok" && (
          <span className="inline-flex items-center gap-1 text-ice">
            <Check size={13} /> {message}
          </span>
        )}
        {state === "err" && (
          <span className="inline-flex items-center gap-1 text-ember">
            <AlertCircle size={13} /> {message}
          </span>
        )}
        {state === "idle" && (
          <span className="opacity-50">
            Invite-only. We're rolling out in cohorts.
          </span>
        )}
      </div>
    </form>
  );
}
