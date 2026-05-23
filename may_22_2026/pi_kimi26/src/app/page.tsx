"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Link as LinkIcon } from "lucide-react";

function WaitlistForm() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("submitting");
    const res = await fetch("/api/waitlist", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    if (res.ok) setStatus("success");
    else setStatus("error");
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3 w-full max-w-sm">
      {status === "success" ? (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="glass-strong rounded-lg p-4 text-center">
          <p className="text-cyan font-medium">You&apos;re in.</p>
          <p className="text-text-secondary text-sm mt-1">We&apos;ll reach out when your invite is ready.</p>
        </motion.div>
      ) : (
        <>
          <div className="flex gap-2">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="your@email.com"
              className="flex-1 bg-elevated border border-border rounded-lg px-4 py-3 text-sm text-text-primary placeholder:text-text-tertiary outline-none focus:border-cyan transition-colors"
            />
            <button
              type="submit"
              disabled={status === "submitting"}
              className="bg-cyan text-void font-semibold rounded-lg px-5 py-3 text-sm hover:opacity-90 transition-opacity disabled:opacity-50"
            >
              {status === "submitting" ? "..." : "Join"}
            </button>
          </div>
          {status === "error" && <p className="text-burnt text-xs">Something went wrong. Try again.</p>}
        </>
      )}
    </form>
  );
}

const plans = [
  { name: "Starter", credits: 10, price: "$19", note: "Perfect for experimenting" },
  { name: "Creator", credits: 50, price: "$79", note: "For regular content creators" },
  { name: "Studio", credits: 200, price: "$249", note: "Agencies & production teams" },
];

export default function LandingPage() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [videoReady, setVideoReady] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    const container = containerRef.current;
    if (!video || !container) return;

    video.muted = true;
    video.playsInline = true;
    video.pause();
    video.currentTime = 0;

    const onLoaded = () => {
      setVideoReady(true);
      video.pause();
      video.currentTime = 0;
    };
    video.addEventListener("loadedmetadata", onLoaded);
    if (video.readyState >= 1) onLoaded();

    const maxTime = 8.75;

    function handleScroll() {
      if (!video || !container) return;
      const rect = container.getBoundingClientRect();
      const windowH = window.innerHeight;
      const scrollable = container.scrollHeight - windowH;
      const scrolled = Math.max(0, -rect.top);
      let progress = 0;
      if (scrollable > 0) {
        progress = Math.min(1, Math.max(0, scrolled / scrollable));
      }
      if (video.duration && isFinite(video.duration)) {
        video.currentTime = Math.min(maxTime, progress * maxTime);
      }
    }

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();

    return () => {
      window.removeEventListener("scroll", handleScroll);
      video.removeEventListener("loadedmetadata", onLoaded);
    };
  }, []);

  return (
    <div ref={containerRef} className="relative" style={{ height: "300vh" }}>
      {/* Sticky video background */}
      <div className="sticky top-0 h-screen w-full overflow-hidden">
        <video
          ref={videoRef}
          src="/videos/videomp_.mp4"
          className="absolute inset-0 w-full h-full object-cover"
          playsInline
          muted
          preload="auto"
          style={{ opacity: videoReady ? 1 : 0, transition: "opacity 0.5s" }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-void/60 via-transparent to-void" />

        {/* Hero content */}
        <div className="absolute inset-0 flex items-center justify-end pr-8 md:pr-20">
          <motion.div
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 1, delay: 0.3 }}
            className="glass-strong rounded-2xl p-8 max-w-md w-full"
          >
            <h1 className="text-3xl md:text-4xl font-semibold tracking-tight leading-tight mb-3">
              Still to <span className="text-cyan">Motion</span>
            </h1>
            <p className="text-text-secondary text-sm leading-relaxed mb-6">
              Upload an image. Describe the movement you want. We transform it into a cinematic video —
              perfect for backgrounds, content, or app assets. Powered by generative AI, refined by you.
            </p>
            <WaitlistForm />
          </motion.div>
        </div>

        {/* Scroll hint */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.5 }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 text-text-tertiary text-xs flex flex-col items-center gap-2"
        >
          <span>Scroll to explore</span>
          <div className="w-5 h-8 rounded-full border border-text-tertiary/40 flex justify-center pt-2">
            <motion.div animate={{ y: [0, 8, 0] }} transition={{ repeat: Infinity, duration: 1.5 }} className="w-1 h-1 rounded-full bg-text-tertiary" />
          </div>
        </motion.div>
      </div>

      {/* Pricing section */}
      <div className="absolute top-[100vh] left-0 right-0">
        <div className="max-w-4xl mx-auto px-6 py-24">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-14"
          >
            <h2 className="text-2xl font-semibold tracking-tight mb-2">Pay as you create</h2>
            <p className="text-text-secondary text-sm">No subscriptions. Buy credits. Generate on demand.</p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {plans.map((plan, i) => (
              <motion.div
                key={plan.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1, duration: 0.5 }}
                className="glass rounded-xl p-6 hover:border-cyan/30 transition-colors group"
              >
                <div className="flex items-baseline justify-between mb-4">
                  <span className="text-sm font-medium text-text-secondary">{plan.name}</span>
                  <span className="text-lg font-semibold">{plan.price}</span>
                </div>
                <div className="text-3xl font-semibold mb-1">
                  {plan.credits} <span className="text-base font-normal text-text-secondary">credits</span>
                </div>
                <p className="text-text-tertiary text-xs mb-6">{plan.note}</p>
                <button className="w-full py-2.5 rounded-lg border border-border text-sm font-medium group-hover:border-cyan group-hover:text-cyan transition-colors">
                  Coming soon
                </button>
              </motion.div>
            ))}
          </div>

          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="mt-16 text-center"
          >
            <a href="/studio" className="inline-flex items-center gap-2 text-cyan text-sm font-medium hover:underline">
              <LinkIcon size={14} />
              Open Studio
            </a>
          </motion.div>
        </div>
      </div>

      {/* Footer */}
      <div className="absolute bottom-0 left-0 right-0 py-8 text-center text-text-tertiary text-xs">
        <p> Invite only. Join the waitlist for early access.</p>
      </div>
    </div>
  );
}
