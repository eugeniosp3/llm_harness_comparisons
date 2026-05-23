"use client";

import Link from "next/link";
import { FormEvent, useEffect, useRef, useState } from "react";
import { CREDIT_COST, MEDIA } from "../lib/constants";

const plans = [
  { name: "Starter", price: "$12", credits: 60, note: "Prototype motion assets" },
  { name: "Studio", price: "$39", credits: 260, note: "Creator calendars" },
  { name: "Production", price: "$149", credits: 1200, note: "Launch libraries" }
];

export function LandingPage() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const stageRef = useRef<HTMLElement | null>(null);
  const [reduced, setReduced] = useState(false);
  const [status, setStatus] = useState<string>("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const set = () => setReduced(media.matches);
    set();
    media.addEventListener("change", set);
    return () => media.removeEventListener("change", set);
  }, []);

  useEffect(() => {
    if (reduced) return;
    let raf = 0;
    const update = () => {
      const video = videoRef.current;
      const stage = stageRef.current;
      if (!video || !stage || Number.isNaN(video.duration)) return;
      const rect = stage.getBoundingClientRect();
      const scrollable = Math.max(1, rect.height - window.innerHeight);
      const progress = Math.min(1, Math.max(0, -rect.top / scrollable));
      const target = progress * 8.75;
      if (Math.abs(video.currentTime - target) > 0.035) video.currentTime = target;
    };
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(update);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [reduced]);

  async function join(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setStatus("");
    const form = new FormData(event.currentTarget);
    const payload = {
      name: String(form.get("name") || ""),
      email: String(form.get("email") || ""),
      useCase: String(form.get("useCase") || "")
    };
    try {
      const res = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not join waitlist");
      setStatus("You're on the private launch list.");
      event.currentTarget.reset();
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Could not join waitlist");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main>
      <section ref={stageRef} className="relative min-h-[220vh] overflow-clip">
        <div className="sticky top-0 h-screen overflow-hidden bg-black">
          {reduced ? (
            <img src={MEDIA.poster} alt="Illustrated mountain train scene" className="h-full w-full object-cover opacity-70" />
          ) : (
            <video ref={videoRef} className="h-full w-full object-cover opacity-80" src={MEDIA.video} muted playsInline preload="auto" aria-hidden="true" />
          )}
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_20%,rgba(103,232,249,.2),transparent_24%),linear-gradient(90deg,rgba(0,0,0,.68),rgba(0,0,0,.18),rgba(0,0,0,.72))]" />
        </div>

        <nav className="fixed right-4 top-4 z-40 flex flex-wrap gap-2 rounded-full border border-white/10 bg-black/25 p-2 text-sm font-semibold text-white backdrop-blur-xl">
          <a className="rounded-full px-3 py-2 hover:bg-white/10" href="#product">Product</a>
          <Link className="rounded-full px-3 py-2 hover:bg-white/10" href="/studio">Studio</Link>
          <a className="rounded-full px-3 py-2 hover:bg-white/10" href="#pricing">Pricing</a>
          <Link className="rounded-full px-3 py-2 hover:bg-white/10" href="/settings">Settings</Link>
          <a className="rounded-full bg-white px-3 py-2 text-black" href="#waitlist">Join</a>
        </nav>

        <div className="pointer-events-none absolute inset-0 flex items-center px-5 py-24 md:px-12">
          <div className="glass camo pointer-events-auto max-w-3xl rounded-[2rem] p-6 text-white md:p-10">
            <p className="mb-4 text-xs font-black uppercase tracking-[0.34em] text-cyan-200">Invite-only motion studio</p>
            <h1 className="max-w-3xl text-5xl font-black leading-[0.92] tracking-[-0.08em] md:text-8xl">Turn one image into cinematic motion.</h1>
            <p className="prose-limit mt-6 text-lg leading-8 text-zinc-200 md:text-xl">Upload a still image, steer the mood, and receive a short video asset built for app backgrounds, launch films, and content calendars.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="#waitlist" className="btn-primary rounded-full px-6 py-3">Join waitlist</a>
              <Link href="/studio" className="btn-secondary rounded-full px-6 py-3">Explore Studio</Link>
            </div>
            <div className="mt-8 grid gap-3 text-sm text-zinc-300 md:grid-cols-3">
              <span>8.75s scroll-cinema sample</span>
              <span>{CREDIT_COST} credits per generation</span>
              <span>Versioned prompt history</span>
            </div>
          </div>
        </div>
      </section>

      <section id="product" className="mx-auto grid w-full max-w-7xl gap-5 px-5 py-24 md:grid-cols-3 md:px-8">
        {["Upload", "Direct", "Ship"].map((title, index) => (
          <article key={title} className="glass rounded-[2rem] p-6">
            <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10 text-xl font-black text-amber-300">0{index + 1}</div>
            <h2 className="text-2xl font-black tracking-tight">{title}</h2>
            <p className="mt-3 text-zinc-400">{index === 0 ? "Start from a single still and project metadata." : index === 1 ? "Use guarded steering prompts to preserve the image while adding tasteful motion." : "Export short assets for backgrounds, reels, product pages, or editorial systems."}</p>
          </article>
        ))}
      </section>

      <section id="pricing" className="mx-auto w-full max-w-7xl px-5 py-12 md:px-8">
        <div className="mb-8 max-w-2xl">
          <p className="text-xs font-black uppercase tracking-[0.28em] text-amber-300">Metered credits</p>
          <h2 className="mt-3 text-4xl font-black tracking-[-0.05em] md:text-6xl">Pay for motion, not seats.</h2>
        </div>
        <div className="grid gap-5 md:grid-cols-3">
          {plans.map((plan) => (
            <article key={plan.name} className="glass rounded-[2rem] p-6">
              <h3 className="text-2xl font-black">{plan.name}</h3>
              <p className="mt-5 text-5xl font-black tracking-tighter">{plan.price}</p>
              <p className="mt-2 text-zinc-400">{plan.credits} credits · {Math.floor(plan.credits / CREDIT_COST)} video generations</p>
              <p className="mt-6 text-sm text-zinc-300">{plan.note}</p>
            </article>
          ))}
        </div>
      </section>

      <section id="waitlist" className="mx-auto grid w-full max-w-7xl gap-6 px-5 py-24 md:grid-cols-[1fr_.9fr] md:px-8">
        <div className="glass rounded-[2rem] p-8">
          <p className="text-xs font-black uppercase tracking-[0.28em] text-cyan-200">Private beta</p>
          <h2 className="mt-3 text-4xl font-black tracking-[-0.05em] md:text-6xl">Request access.</h2>
          <p className="mt-4 text-zinc-400">Accounts are disabled for the MVP. Join the waitlist and explore the unlocked Studio demo today.</p>
        </div>
        <form onSubmit={join} className="glass rounded-[2rem] p-6" aria-label="Join waitlist">
          <label className="mb-4 block text-sm font-bold">Name<input className="input mt-2" name="name" minLength={2} required /></label>
          <label className="mb-4 block text-sm font-bold">Email<input className="input mt-2" name="email" type="email" required /></label>
          <label className="mb-4 block text-sm font-bold">Use case<textarea className="input mt-2 min-h-28" name="useCase" maxLength={500} required /></label>
          <button disabled={busy} className="btn-primary w-full rounded-full px-6 py-3 disabled:opacity-50">{busy ? "Joining…" : "Join waitlist"}</button>
          {status && <p className="mt-4 text-sm text-cyan-100" role="status">{status}</p>}
        </form>
      </section>
    </main>
  );
}
