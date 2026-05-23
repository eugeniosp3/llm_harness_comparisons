"use client";

import { useState } from "react";
import { GlassPanel } from "./GlassPanel";

export function WaitlistForm() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">(
    "idle",
  );
  const [message, setMessage] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("loading");
    try {
      const res = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed");
      setStatus("done");
      setMessage("You're on the list. Invites roll out in waves.");
      setEmail("");
    } catch (err) {
      setStatus("error");
      setMessage(err instanceof Error ? err.message : "Something went wrong");
    }
  }

  return (
    <GlassPanel>
      <p className="text-xs uppercase tracking-[0.18em] text-[#e08a2e]">
        Invite only
      </p>
      <h3 className="mt-2 text-2xl font-semibold tracking-tight">
        Join the waitlist
      </h3>
      <p className="mt-2 text-sm text-zinc-400">
        Accounts are invite-only while we scale generation quality.
      </p>
      <form onSubmit={submit} className="mt-5 flex flex-col gap-3 sm:flex-row">
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@studio.com"
          className="flex-1 rounded-2xl border border-white/15 bg-black/30 px-4 py-3 text-sm outline-none ring-[#e08a2e]/40 focus:ring-2"
        />
        <button
          type="submit"
          disabled={status === "loading"}
          className="rounded-2xl bg-[#e08a2e] px-5 py-3 text-sm font-medium text-black transition hover:bg-[#f0a050] disabled:opacity-60"
        >
          {status === "loading" ? "Saving…" : "Request invite"}
        </button>
      </form>
      {message ? (
        <p
          className={`mt-3 text-sm ${status === "error" ? "text-red-400" : "text-emerald-400"}`}
        >
          {message}
        </p>
      ) : null}
    </GlassPanel>
  );
}
