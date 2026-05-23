"use client";
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';

const tiers = [
  ['Private Preview', '$0', 'Join the invite queue, test curated drops, 25 founding credits when approved.'],
  ['Studio Metered', '$29', '300 credits included, then pay per generation with priority render slots.'],
  ['Concierge', 'Custom', 'Team seats, brand-safe prompt presets, managed asset libraries, private render capacity.']
];

export default function Landing() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [form, setForm] = useState({ name:'', email:'', intended_use:'' });
  const [message, setMessage] = useState('');

  useEffect(() => {
    const maxTime = 8.75;
    const scrub = () => {
      const video = videoRef.current; if (!video) return;
      const doc = document.documentElement;
      const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
      const progress = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      if (Number.isFinite(video.duration)) video.currentTime = progress * maxTime;
    };
    const video = videoRef.current;
    video?.addEventListener('loadedmetadata', scrub);
    window.addEventListener('scroll', scrub, { passive: true });
    scrub();
    return () => { window.removeEventListener('scroll', scrub); video?.removeEventListener('loadedmetadata', scrub); };
  }, []);

  async function join(e: React.FormEvent) {
    e.preventDefault(); setMessage('Joining private queue…');
    const res = await fetch('/api/waitlist', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(form) });
    const data = await res.json();
    setMessage(res.ok ? 'You are on the private beta waitlist.' : data.error || 'Could not join waitlist.');
  }

  return <main className="min-h-[260vh] bg-black text-white">
    <video ref={videoRef} className="fixed inset-0 h-full w-full object-cover opacity-70" src="/resources/videomp_.mp4" muted playsInline preload="metadata" aria-hidden="true" />
    <div className="fixed inset-0 bg-[radial-gradient(circle_at_50%_15%,rgba(41,182,255,.18),transparent_30%),linear-gradient(180deg,rgba(0,0,0,.28),rgba(0,0,0,.92))]" />
    <nav className="fixed left-1/2 top-4 z-30 flex w-[min(1080px,calc(100%-24px))] -translate-x-1/2 items-center justify-between rounded-full glass-dark px-5 py-3 text-sm">
      <Link href="/" className="font-semibold tracking-tight">HERMES</Link>
      <div className="hidden gap-6 text-white/70 md:flex"><a href="#pricing">Pricing</a><a href="#waitlist">Waitlist</a><Link href="/studio">Studio</Link><Link href="/settings">Settings</Link></div>
      <Link href="/studio" className="rounded-full bg-white px-4 py-2 text-black">Open Studio</Link>
    </nav>

    <section className="relative z-10 flex min-h-screen items-center px-5 pt-24">
      <div className="mx-auto grid w-full max-w-6xl gap-8 md:grid-cols-[1.1fr_.9fr] md:items-end">
        <div className="glass orange-glow rounded-[34px] p-7 md:p-10">
          <p className="mb-4 text-xs uppercase tracking-[.36em] text-[#ff9f1c]">Invite-only motion atelier</p>
          <h1 className="max-w-3xl text-5xl font-semibold leading-[.95] tracking-[-.07em] md:text-7xl">Turn a still image into a cinematic video surface.</h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-white/78">Upload an image, direct the mood, and generate tasteful 8.75-second motion backgrounds for apps, launches, reels, and premium content systems.</p>
          <div className="mt-8 flex flex-wrap gap-3"><a href="#waitlist" className="rounded-full bg-[#ff9f1c] px-6 py-3 font-medium text-black">Request access</a><Link href="/studio" className="rounded-full border border-white/25 px-6 py-3 text-white">Explore prototype</Link></div>
        </div>
        <div className="glass-dark rounded-[30px] p-5">
          <div className="speedline mb-5" />
          <p className="text-sm uppercase tracking-[.28em] text-white/45">Frame scrub</p>
          <p className="mt-3 text-3xl font-semibold tracking-[-.04em]">Scroll controls the wallpaper. Reverse the page to reverse the film.</p>
          <p className="mt-4 text-sm leading-6 text-white/58">Playback is muted and clamped before the model hallucination fade. Reduced-motion users still receive the static cinematic frame.</p>
        </div>
      </div>
    </section>

    <section className="relative z-10 mx-auto grid max-w-6xl gap-5 px-5 py-24 md:grid-cols-3">
      {['Prompt-protected cinematic motion','Project libraries for content calendars','Comment-driven video version history'].map((t,i)=><div key={t} className="glass-dark rounded-[28px] p-6"><span className="text-4xl">{['🎬','🏁','⌚'][i]}</span><h2 className="mt-6 text-2xl font-semibold tracking-[-.04em]">{t}</h2><p className="mt-3 text-sm leading-6 text-white/60">Designed for creators who want art-directed movement, not random hallucinated footage or a bloated editor.</p></div>)}
    </section>

    <section className="relative z-10 mx-auto max-w-6xl px-5 py-16">
      <div className="glass-dark rounded-[34px] p-6 md:p-8">
        <p className="text-xs uppercase tracking-[.34em] text-[#ff9f1c]">Style system from the supplied references</p>
        <h2 className="mt-4 text-4xl font-semibold tracking-[-.05em]">Technical fabric, sport-watch telemetry, and warm creator energy.</h2>
        <div className="mt-7 grid gap-4 md:grid-cols-3">
          {[
            ['/resources/me.png','Warm cap orange, black frames, electric-blue outerwear, cinematic night bokeh.'],
            ['/resources/shirt.png','Matte black topographic fabric texture, subtle patterning, athletic restraint.'],
            ['/resources/watch.png','Garmin Fenix orange strap, sapphire-blue metrics, dark dial, precise credit telemetry.']
          ].map(([src,copy])=><div key={src} className="rounded-[26px] border border-white/10 bg-white/[.04] p-3"><img src={src} alt={copy} className="h-48 w-full rounded-[20px] object-cover"/><p className="mt-3 text-sm leading-6 text-white/64">{copy}</p></div>)}
        </div>
      </div>
    </section>

    <section id="pricing" className="relative z-10 mx-auto max-w-6xl px-5 py-20"><h2 className="text-4xl font-semibold tracking-[-.05em]">Metered credits, private access.</h2><div className="mt-8 grid gap-5 md:grid-cols-3">{tiers.map(([name,price,copy])=><div key={name} className="glass rounded-[30px] p-6"><p className="text-[#29b6ff]">{name}</p><p className="mt-4 text-4xl font-semibold">{price}</p><p className="mt-4 text-white/66">{copy}</p></div>)}</div></section>

    <section id="waitlist" className="relative z-10 mx-auto max-w-3xl px-5 pb-32 pt-12">
      <form onSubmit={join} className="glass rounded-[34px] p-7 md:p-10"><h2 className="text-4xl font-semibold tracking-[-.05em]">Join the waitlist</h2><p className="mt-3 text-white/64">Accounts are invite-only while the render pipeline is curated.</p>
        <div className="mt-7 grid gap-4 md:grid-cols-2"><input required placeholder="Name" className="rounded-2xl border border-white/15 bg-black/45 p-4" value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/><input required type="email" placeholder="Email" className="rounded-2xl border border-white/15 bg-black/45 p-4" value={form.email} onChange={e=>setForm({...form,email:e.target.value})}/></div>
        <textarea maxLength={500} placeholder="What would you create with image-to-video backgrounds?" className="mt-4 min-h-28 w-full rounded-2xl border border-white/15 bg-black/45 p-4" value={form.intended_use} onChange={e=>setForm({...form,intended_use:e.target.value})}/>
        <button className="mt-5 rounded-full bg-white px-6 py-3 text-black">Request invite</button>{message && <p className="mt-4 text-[#ff9f1c]">{message}</p>}
      </form>
    </section>
  </main>;
}
