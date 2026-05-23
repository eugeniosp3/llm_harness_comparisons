import Link from "next/link";
import { GlassPanel } from "@/components/GlassPanel";
import {
  ScrollScrubVideo,
  StaticVideoBackdrop,
} from "@/components/ScrollScrubVideo";
import { StyleBrandStrip } from "@/components/StyleBrandStrip";
import { WaitlistForm } from "@/components/WaitlistForm";
import {
  CREDITS_PER_RENDER,
  MARKETING_FEATURES,
  PRICING_TIERS,
} from "@/lib/constants";

export default function HomePage() {
  return (
    <main className="relative">
      <ScrollScrubVideo />

      <div className="relative mx-auto max-w-6xl space-y-24 px-5 pb-32 pt-28">
        <section className="min-h-[70vh]">
          <GlassPanel className="max-w-2xl border-white/20 bg-black/45 text-zinc-100">
            <p className="text-xs uppercase tracking-[0.22em] text-[#e08a2e]">
              Image → ambient video
            </p>
            <h1 className="mt-4 text-5xl font-semibold leading-[1.05] tracking-tight md:text-6xl">
              Still frames that breathe into motion.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-zinc-200">
              Upload a photograph and receive a cinematic loop for backgrounds,
              social calendars, and product storytelling. Scroll the hero to
              scrub the sample forward and back through the first 8.75 seconds.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href="#pricing"
                className="rounded-2xl bg-[#e08a2e] px-5 py-3 text-sm font-medium text-black"
              >
                View pricing
              </a>
              <Link
                href="/studio"
                className="rounded-2xl border border-white/15 px-5 py-3 text-sm text-white"
              >
                Open studio
              </Link>
            </div>
          </GlassPanel>
        </section>

        <StyleBrandStrip />

        <section id="features" className="relative grid gap-4 sm:grid-cols-2">
          {MARKETING_FEATURES.map((feature) => (
            <GlassPanel key={feature.title}>
              <h3 className="text-lg font-semibold">{feature.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                {feature.body}
              </p>
            </GlassPanel>
          ))}
        </section>

        <section className="relative">
          <GlassPanel>
            <h2 className="text-2xl font-semibold">How credits work</h2>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-zinc-400">
              Lumina is metered pay-per-use. Each render costs{" "}
              <strong className="text-[#e08a2e]">{CREDITS_PER_RENDER} credits</strong>.
              New studio sessions start with 200 credits — enough for 40 renders.
              Top up via Settings when you need more.
            </p>
            <ol className="mt-5 grid gap-3 text-sm text-zinc-400 sm:grid-cols-3">
              <li className="rounded-2xl border border-white/10 p-4">
                1. Upload a still in Studio
              </li>
              <li className="rounded-2xl border border-white/10 p-4">
                2. Prompt motion mood + generate
              </li>
              <li className="rounded-2xl border border-white/10 p-4">
                3. Refine via version comments
              </li>
            </ol>
          </GlassPanel>
        </section>

        <StaticVideoBackdrop />

        <section id="pricing" className="relative grid gap-5 md:grid-cols-3">
          {PRICING_TIERS.map((tier) => (
            <GlassPanel
              key={tier.name}
              className={
                "featured" in tier && tier.featured
                  ? "ring-1 ring-[#e08a2e]/50"
                  : ""
              }
            >
              <p className="text-xs uppercase tracking-[0.16em] text-zinc-500">
                {tier.name}
              </p>
              <p className="mt-3 text-4xl font-semibold">${tier.price}</p>
              <p className="mt-1 text-sm text-[#e08a2e]">
                {tier.credits} credits · {tier.perRender}
              </p>
              <p className="mt-4 text-sm leading-relaxed text-zinc-400">
                {tier.detail}
              </p>
            </GlassPanel>
          ))}
        </section>

        <section id="waitlist" className="relative">
          <WaitlistForm />
        </section>
      </div>
    </main>
  );
}
