import Link from "next/link";
import {
  ScrubVideoWallpaper,
  ScrubProgressRail,
} from "@/components/landing/ScrubVideoHero";
import { TopBar } from "@/components/landing/TopBar";
import { WaitlistForm } from "@/components/landing/WaitlistForm";
import { Logo } from "@/components/Logo";
import {
  Sparkles,
  Film,
  Layers,
  Wand2,
  Lock,
  Repeat2,
  Check,
  ArrowRight,
} from "lucide-react";

export default function LandingPage() {
  return (
    <>
      {/* Video is the wallpaper of the entire landing — fixed, scroll-driven. */}
      <ScrubVideoWallpaper />
      <ScrubProgressRail />
      <TopBar />

      {/* All sections sit on top of the video, in glass. */}
      <div className="relative">
        {/* HERO */}
        <section className="min-h-[100svh] flex items-center px-5 md:px-16 pt-[120px] pb-24">
          <div className="max-w-6xl mx-auto w-full">
            <div className="glass glass-thick glass-hairline rounded-3xl max-w-[600px] p-7 md:p-10 fade-in">
              <div className="flex items-center gap-2 timecode mb-4">
                <span className="inline-block h-1.5 w-1.5 rounded-full bg-ember animate-breathe" />
                Invite-only · cohort 01
              </div>
              <h1 className="font-display tracking-tightest text-[44px] md:text-[68px] leading-[0.95] font-semibold">
                Stills,
                <br />
                <span className="italic font-light text-bone/85">
                  in motion.
                </span>
              </h1>
              <p className="mt-5 text-[15px] leading-relaxed text-bone/75 max-w-[46ch]">
                CLAUDE_CODE_CLI turns a single image into a short, seamless motion asset —
                for backgrounds, B-roll, content drops, and ambient texture.
                Scroll to advance the film.
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Link href="#waitlist" className="btn btn-primary">
                  Request invite <ArrowRight size={14} />
                </Link>
                <Link href="/studio" className="btn btn-ghost">
                  Open Studio
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* CAPABILITY */}
        <section
          id="features"
          className="min-h-[100svh] flex items-center px-5 md:px-16 py-24"
        >
          <div className="max-w-6xl mx-auto w-full">
            <div className="glass glass-hairline rounded-3xl p-7 md:p-10">
              <p className="timecode mb-3">02 · capability</p>
              <h2 className="font-display font-semibold tracking-tighter text-3xl md:text-5xl max-w-3xl">
                Built for makers who ship visuals every day.
              </h2>
              <p className="mt-4 text-bone/70 max-w-xl text-[15px] leading-relaxed">
                A focused tool, not a Swiss Army knife. Upload an image,
                describe the motion, get a loop-friendly clip ready for the
                canvas.
              </p>

              <div className="mt-10 grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {FEATURES.map((f) => (
                  <div
                    key={f.title}
                    className="rounded-2xl p-5 border border-white/10 bg-white/[0.04] backdrop-blur-md transition-transform hover:-translate-y-0.5"
                  >
                    <div className="flex items-center justify-between">
                      <div className="h-9 w-9 rounded-xl bg-white/5 grid place-items-center border border-white/10">
                        <f.Icon size={16} className="text-ember" />
                      </div>
                      <span className="timecode opacity-50">{f.tag}</span>
                    </div>
                    <h3 className="mt-4 font-display font-semibold tracking-tight text-lg">
                      {f.title}
                    </h3>
                    <p className="mt-1.5 text-bone/70 text-[13.5px] leading-relaxed">
                      {f.body}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* PRICING */}
        <section
          id="pricing"
          className="min-h-[100svh] flex items-center px-5 md:px-16 py-24"
        >
          <div className="max-w-6xl mx-auto w-full">
            <div className="glass glass-hairline rounded-3xl p-7 md:p-10">
              <p className="timecode mb-3">03 · pricing</p>
              <h2 className="font-display font-semibold tracking-tighter text-3xl md:text-5xl">
                Pay per frame.
              </h2>
              <p className="mt-4 text-bone/70 max-w-xl text-[15px] leading-relaxed">
                No subscriptions, no minimums. Buy frames, spend them on
                renders. One generation = 4 frames. Re-prompts are 4 frames
                each.
              </p>

              <div className="mt-10 grid md:grid-cols-3 gap-4">
                {TIERS.map((t) => (
                  <div
                    key={t.name}
                    className={`rounded-3xl p-6 flex flex-col border backdrop-blur-md ${
                      t.featured
                        ? "border-ember/40 bg-ember/[0.07]"
                        : "border-white/10 bg-white/[0.04]"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <h3 className="font-display font-semibold tracking-tight text-lg">
                        {t.name}
                      </h3>
                      {t.featured && (
                        <span className="timecode text-ember">★ Best</span>
                      )}
                    </div>
                    <p className="text-bone/60 text-[12.5px] mt-1">{t.tagline}</p>
                    <div className="mt-5 flex items-baseline gap-1">
                      <span className="font-display font-semibold text-4xl tracking-tightest">
                        ${t.price}
                      </span>
                      <span className="text-bone/60 text-sm">/ one-time</span>
                    </div>
                    <div className="mt-1 timecode text-bone/60">
                      {t.frames} frames · {t.gens} generations
                    </div>
                    <ul className="mt-6 space-y-2 text-[13.5px] text-bone/80">
                      {t.perks.map((p) => (
                        <li key={p} className="flex items-start gap-2">
                          <Check
                            size={14}
                            className="mt-[3px] text-ember shrink-0"
                          />
                          <span>{p}</span>
                        </li>
                      ))}
                    </ul>
                    <Link href="#waitlist" className="mt-auto pt-6">
                      <span
                        className={`btn w-full justify-center ${
                          t.featured ? "btn-primary" : ""
                        }`}
                      >
                        Request invite
                      </span>
                    </Link>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* WAITLIST — this section ends near the bottom of scroll, which
            is where the video fades to black per brief. Natural finale. */}
        <section
          id="waitlist"
          className="min-h-[100svh] flex items-center px-5 md:px-16 py-24"
        >
          <div className="max-w-3xl mx-auto w-full text-center">
            <div className="glass glass-thick glass-hairline rounded-3xl p-8 md:p-12 fade-in">
              <p className="timecode mb-3">04 · invite</p>
              <h2 className="font-display font-semibold tracking-tighter text-3xl md:text-5xl">
                Join the first cohort.
              </h2>
              <p className="mt-4 text-bone/70 text-[15px] leading-relaxed max-w-xl mx-auto">
                We're letting creators in slowly. Drop your email and we'll
                send an invite when there's a seat for you.
              </p>
              <div className="mt-8 flex justify-center">
                <WaitlistForm source="landing" />
              </div>
              <p className="mt-10 timecode flex items-center justify-center gap-2 opacity-70">
                <Lock size={11} /> No accounts yet — invite-only
              </p>
            </div>
          </div>
        </section>

        {/* Footer over solid ink so the page has a clean bottom edge */}
        <footer className="relative bg-ink/95 backdrop-blur-md border-t border-white/5 py-10 px-5 md:px-16">
          <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-4 text-bone/60 text-[12px]">
            <div className="flex items-center gap-2">
              <Logo size="sm" withText />
              <span className="opacity-50">© {new Date().getFullYear()}</span>
            </div>
            <div className="flex items-center gap-4">
              <Link href="/studio" className="hover:text-bone">
                Studio
              </Link>
              <Link href="/settings" className="hover:text-bone">
                Settings
              </Link>
              <span className="opacity-60">Invite-only</span>
            </div>
          </div>
        </footer>
      </div>
    </>
  );
}

const FEATURES = [
  {
    title: "One image, motion that loops",
    body:
      "Drop a still and CLAUDE_CODE_CLI produces a clean, seamless motion asset suitable for backgrounds and B-roll.",
    Icon: Film,
    tag: "01",
  },
  {
    title: "Steer with words",
    body:
      "Layer in direction with a prompt — drift, parallax, lens breathing, weather. A safety-latched system prompt keeps results on-brief.",
    Icon: Wand2,
    tag: "02",
  },
  {
    title: "Projects, not files",
    body:
      "Organize work into projects. Great for content calendars and social drops where assets stack up fast.",
    Icon: Layers,
    tag: "03",
  },
  {
    title: "Version history by comment",
    body:
      "Each comment is a new take. Compare, revert, pin a take as current — without losing earlier explorations.",
    Icon: Repeat2,
    tag: "04",
  },
  {
    title: "Quietly luxurious",
    body:
      "Designed for daily use, not demos. Dark by default with a single warm signal. Light mode included.",
    Icon: Sparkles,
    tag: "05",
  },
  {
    title: "Private by default",
    body:
      "Local-first storage. No accounts, no sharing surface, no surprise sync. The asset stays yours.",
    Icon: Lock,
    tag: "06",
  },
];

const TIERS = [
  {
    name: "Single",
    tagline: "Try CLAUDE_CODE_CLI on a single drop.",
    price: 9,
    frames: 40,
    gens: 10,
    featured: false,
    perks: ["Standard queue", "1080p output", "Email support"],
  },
  {
    name: "Studio",
    tagline: "For creators shipping weekly.",
    price: 29,
    frames: 160,
    gens: 40,
    featured: true,
    perks: [
      "Priority queue",
      "1080p output, watermark-free",
      "Project history & re-takes",
      "Comment-based version control",
    ],
  },
  {
    name: "Atelier",
    tagline: "For agencies and content teams.",
    price: 79,
    frames: 500,
    gens: 125,
    featured: false,
    perks: [
      "Top of queue",
      "2160p exports (coming soon)",
      "Bulk export",
      "Brand-safety controls",
    ],
  },
];
