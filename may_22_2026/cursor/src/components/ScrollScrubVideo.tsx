"use client";

import { useEffect, useRef } from "react";
import { SAMPLE_VIDEO, VIDEO_END_SECONDS } from "@/lib/constants";

export function ScrollScrubVideo() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const heroTrackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    const heroTrack = heroTrackRef.current;
    if (!video || !heroTrack) return;

    video.muted = true;
    video.pause();

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (reducedMotion) {
      video.currentTime = VIDEO_END_SECONDS * 0.35;
      return;
    }

    const onScroll = () => {
      const rect = heroTrack.getBoundingClientRect();
      const total = heroTrack.offsetHeight - window.innerHeight;
      const scrolled = Math.min(Math.max(-rect.top, 0), total);
      const progress = total > 0 ? scrolled / total : 0;
      if (video.readyState >= 1) {
        video.currentTime = progress * VIDEO_END_SECONDS;
      }
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-[#070708]">
        <video
          ref={videoRef}
          src={SAMPLE_VIDEO}
          preload="auto"
          playsInline
          muted
          aria-hidden
          className="h-full w-full object-cover opacity-90"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#070708]/35 via-[#070708]/10 to-[#070708]/90" />
      </div>
      {/* Scrub only while hero is in view */}
      <div ref={heroTrackRef} className="h-[180vh]" aria-hidden />
    </>
  );
}

export function StaticVideoBackdrop() {
  return (
    <div
      className="pointer-events-none fixed inset-0 -z-10 bg-[#070708]"
      aria-hidden
    >
      <div className="absolute inset-0 bg-gradient-to-b from-[#0d1118] via-[#070708] to-[#070708]" />
    </div>
  );
}
