"use client";
import { useEffect, useRef } from "react";

/**
 * Full-page scrubbed video wallpaper.
 *
 * The video is fixed behind the entire landing page. Scrolling the page
 * maps 0 → 100% of scroll progress to currentTime 0 → 8.75s (the brief's
 * "good" window before the Omni hallucination begins). Scrolling back
 * reverses the video.
 *
 * Behavior:
 *  - Desktop / fine-pointer: rAF tween toward a scroll-derived target so
 *    seeking feels smooth, not choppy on each wheel event.
 *  - Touch / coarse-pointer: per-frame seek is unreliable on iOS Safari,
 *    so we autoplay/loop muted instead.
 */

const CLIP_END_SECONDS = 8.75;
const TWEEN = 0.18;

export function ScrubVideoWallpaper({
  src = "/media/demo.mp4",
}: {
  src?: string;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const targetTime = useRef(0);
  const rafId = useRef<number | null>(null);

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;

    v.muted = true;
    v.playsInline = true;
    v.preload = "auto";

    const coarse =
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(pointer: coarse)").matches;

    if (coarse) {
      v.loop = true;
      v.autoplay = true;
      v.play().catch(() => {});
      return;
    }

    function onScroll() {
      if (!v) return;
      const max = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const progress = Math.min(1, Math.max(0, window.scrollY / max));
      targetTime.current = progress * CLIP_END_SECONDS;
    }
    function tick() {
      if (!v) return;
      const t = targetTime.current;
      const cur = v.currentTime;
      const next = cur + (t - cur) * TWEEN;
      if (Math.abs(next - cur) > 0.01) {
        try {
          v.currentTime = Math.min(CLIP_END_SECONDS, Math.max(0, next));
        } catch {}
      }
      rafId.current = requestAnimationFrame(tick);
    }

    function onReady() {
      v?.pause();
    }

    v.addEventListener("loadedmetadata", onReady);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    onScroll();
    rafId.current = requestAnimationFrame(tick);

    return () => {
      v.removeEventListener("loadedmetadata", onReady);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (rafId.current) cancelAnimationFrame(rafId.current);
    };
  }, []);

  return (
    <div
      className="fixed inset-0 -z-10 overflow-hidden bg-ink"
      aria-hidden="true"
    >
      <video
        ref={videoRef}
        src={src}
        className="absolute inset-0 h-full w-full object-cover"
        muted
        playsInline
      />
      {/* Soft vignette so glass cards stay legible no matter the frame */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse at 50% 50%, transparent 30%, rgba(0,0,0,.55) 100%)",
        }}
      />
      {/* Subtle scan lines — F1 pitwall texture, low opacity */}
      <div
        className="pointer-events-none absolute inset-0 mix-blend-overlay opacity-[.04]"
        style={{
          backgroundImage:
            "repeating-linear-gradient(0deg, rgba(255,255,255,.18) 0px, rgba(255,255,255,.18) 1px, transparent 1px, transparent 3px)",
        }}
      />
    </div>
  );
}

/**
 * Scroll progress indicator — a thin orange rail anchored top of viewport
 * that fills as the user advances the film. Pure UX cue; no scrub by drag.
 */
export function ScrubProgressRail() {
  const fillRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    function onScroll() {
      const max = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const progress = Math.min(1, Math.max(0, window.scrollY / max));
      if (fillRef.current) {
        fillRef.current.style.transform = `scaleX(${progress})`;
      }
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);
  return (
    <div
      aria-hidden="true"
      className="fixed top-0 left-0 right-0 h-[2px] z-40 pointer-events-none"
    >
      <div
        ref={fillRef}
        className="h-full origin-left bg-ember"
        style={{ transform: "scaleX(0)", transition: "transform 120ms linear" }}
      />
    </div>
  );
}
