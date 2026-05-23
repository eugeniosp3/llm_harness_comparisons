import Link from 'next/link';
import { ScrollScrubVideo } from '@/components/ScrollScrubVideo';
import { WaitlistForm } from '@/components/WaitlistForm';

export default function HomePage() {
  return (
    <main className="relative">
      {/* HERO */}
      <ScrollScrubVideo src="/demo/hero-loop.mp4" poster="/demo/source.jpeg" maxTime={8.75}>
        <div className="glass max-w-[640px] w-full px-7 py-8 rounded-2xl">
          <div className="telemetry mb-3" style={{ color: 'rgba(255,255,255,0.7)' }}>
            PI_CLAUDE_47 · INVITE-ONLY BETA
          </div>
          <h1
            className="font-display"
            style={{
              fontSize: 'clamp(34px, 5.6vw, 64px)',
              lineHeight: 1.02,
              letterSpacing: '-0.02em',
              fontWeight: 600,
            }}
          >
            A still,
            <br />
            <em style={{ color: '#ff9a5e', fontStyle: 'italic' }}>made motion.</em>
          </h1>
          <p className="mt-4 text-[15.5px] leading-[1.55]" style={{ color: 'rgba(233,233,236,0.86)' }}>
            Upload one image. Receive a looping motion clip you can drop into a
            landing page, content calendar, or short-form reel. Built for studios
            that care about restraint.
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            <Link href="#waitlist" className="btn btn-primary">
              Join the waitlist
            </Link>
            <Link href="/studio" className="btn">
              Open the Studio →
            </Link>
          </div>
          <div className="mt-5 text-[12px] telemetry" style={{ color: 'rgba(255,255,255,0.55)' }}>
            scroll to scrub · muted · 00:00 → 00:08.75
          </div>
        </div>
      </ScrollScrubVideo>

      {/* HOW IT WORKS */}
      <section className="px-6 py-24 max-w-[1080px] mx-auto">
        <div className="telemetry mb-3" style={{ color: 'var(--ink-dim)' }}>HOW IT WORKS</div>
        <h2 className="font-display text-3xl md:text-5xl tracking-tight mb-10" style={{ letterSpacing: '-0.02em' }}>
          Three quiet steps.
        </h2>
        <div className="grid md:grid-cols-3 gap-4">
          {[
            { n: '01', t: 'Upload', d: 'Drop a PNG or JPG into a project. Any aspect ratio.' },
            { n: '02', t: 'Prompt', d: 'Describe the mood. Our system prompt handles the technical guardrails.' },
            { n: '03', t: 'Receive a loop', d: 'A seamless 3–8s clip, ready for web, reels, or wallpaper.' },
          ].map((s) => (
            <div key={s.n} className="card p-6">
              <div className="telemetry mb-3" style={{ color: 'var(--ink-dim)' }}>{s.n}</div>
              <div className="font-display text-2xl mb-2" style={{ letterSpacing: '-0.01em' }}>{s.t}</div>
              <div className="text-[14px]" style={{ color: 'var(--ink-dim)' }}>{s.d}</div>
            </div>
          ))}
        </div>
      </section>

      {/* PRICING */}
      <section id="pricing" className="px-6 py-24 max-w-[1080px] mx-auto">
        <div className="telemetry mb-3" style={{ color: 'var(--ink-dim)' }}>PRICING · CREDIT-METERED</div>
        <h2 className="font-display text-3xl md:text-5xl tracking-tight mb-2" style={{ letterSpacing: '-0.02em' }}>
          Pay per loop.
        </h2>
        <p className="mb-10 text-[15px]" style={{ color: 'var(--ink-dim)' }}>
          1 credit = 1 generation. Credits roll 90 days. Top up any time. (Billing is a demo in this beta.)
        </p>
        <div className="grid md:grid-cols-3 gap-4">
          {[
            { name: 'Espresso', price: '$9', cr: '30 credits', tag: 'For trying it on a couple of posts', cta: 'Start small' },
            { name: 'Atelier', price: '$39', cr: '200 credits', tag: 'For a real content calendar', cta: 'Pick this', primary: true },
            { name: 'Studio Pro', price: '$129', cr: '800 credits', tag: 'For agencies and busy reels', cta: 'Go big' },
          ].map((p) => (
            <div
              key={p.name}
              className="card p-6 relative"
              style={{
                borderColor: p.primary ? 'rgba(255,106,26,0.4)' : 'var(--line)',
                background: p.primary ? 'linear-gradient(180deg, rgba(255,106,26,0.06), transparent)' : 'var(--panel)',
              }}
            >
              {p.primary && (
                <div className="absolute -top-3 right-4 telemetry px-2 py-1 rounded-full"
                  style={{
                    color: '#ffb892',
                    background: 'rgba(255,106,26,0.12)',
                    border: '1px solid rgba(255,106,26,0.4)',
                  }}
                >Recommended</div>
              )}
              <div className="font-display text-2xl mb-1">{p.name}</div>
              <div className="text-[13px]" style={{ color: 'var(--ink-dim)' }}>{p.tag}</div>
              <div className="my-5 flex items-baseline gap-2">
                <span className="font-display text-5xl" style={{ letterSpacing: '-0.02em' }}>{p.price}</span>
                <span className="telemetry">/month</span>
              </div>
              <div className="text-[14px] mb-6">{p.cr}</div>
              <Link href="#waitlist" className={p.primary ? 'btn btn-primary w-full justify-center' : 'btn w-full justify-center'}>
                {p.cta}
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* WAITLIST */}
      <section id="waitlist" className="px-6 py-24 max-w-[1080px] mx-auto">
        <div className="card p-7 md:p-10" style={{ borderColor: 'rgba(255,255,255,0.08)' }}>
          <div className="telemetry mb-3" style={{ color: 'var(--ink-dim)' }}>WAITLIST · INVITE-ONLY</div>
          <h2 className="font-display text-3xl md:text-4xl tracking-tight mb-3" style={{ letterSpacing: '-0.02em' }}>
            We onboard in small batches.
          </h2>
          <p className="mb-6 text-[15px]" style={{ color: 'var(--ink-dim)' }}>
            Tell us what you’ll make and we’ll send an invite when there’s a seat. No account is created on this page.
          </p>
          <WaitlistForm />
        </div>
      </section>

      <footer className="px-6 py-10 border-t" style={{ borderColor: 'var(--line)' }}>
        <div className="max-w-[1080px] mx-auto flex flex-wrap items-center justify-between gap-4 text-[13px]"
          style={{ color: 'var(--ink-dim)' }}>
          <div>© {new Date().getFullYear()} PI_CLAUDE_47 · Invite-only beta</div>
          <div className="flex items-center gap-4">
            <Link href="/studio">Studio</Link>
            <Link href="/settings">Settings</Link>
            <Link href="#pricing">Pricing</Link>
          </div>
        </div>
      </footer>
    </main>
  );
}
