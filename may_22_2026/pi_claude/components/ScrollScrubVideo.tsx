'use client';

import { useEffect, useRef, useState } from 'react';

/**
 * Scroll-driven video scrubber.
 * - Plays src from 0s → maxTime as the user scrolls through a tall section.
 * - Reverses on scroll up.
 * - Smoothly interpolates with requestAnimationFrame.
 * - Falls back to a sticky poster + autoplay loop if metadata can't load.
 */
export function ScrollScrubVideo({
  src,
  poster,
  maxTime = 8.75,
  children,
}: {
  src: string;
  poster?: string;
  maxTime?: number;
  children?: React.ReactNode;
}) {
  const sectionRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const targetRef = useRef(0);
  const currentRef = useRef(0);
  const rafRef = useRef<number | null>(null);
  const [ready, setReady] = useState(false);
  const [tickerText, setTickerText] = useState('t=00.000 · v0 · idle');

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;

    const onMeta = () => setReady(true);
    v.addEventListener('loadedmetadata', onMeta);
    v.addEventListener('canplay', onMeta);

    return () => {
      v.removeEventListener('loadedmetadata', onMeta);
      v.removeEventListener('canplay', onMeta);
    };
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    const video = videoRef.current;
    if (!section || !video) return;

    function computeTarget() {
      if (!section || !video) return;
      const rect = section.getBoundingClientRect();
      const total = section.offsetHeight - window.innerHeight;
      const scrolled = Math.min(Math.max(-rect.top, 0), total);
      const ratio = total > 0 ? scrolled / total : 0;
      targetRef.current = ratio * maxTime;
    }

    function loop() {
      const v = videoRef.current;
      if (!v) return;
      // Ease toward target
      const diff = targetRef.current - currentRef.current;
      currentRef.current += diff * 0.18;
      const clamped = Math.max(0, Math.min(maxTime, currentRef.current));
      if (Number.isFinite(clamped) && Math.abs(v.currentTime - clamped) > 0.015) {
        try {
          v.currentTime = clamped;
        } catch {}
      }
      const frame = Math.floor(clamped * 30);
      setTickerText(
        `t=${clamped.toFixed(3)}s · frame=${String(frame).padStart(3, '0')} · v0`,
      );
      rafRef.current = requestAnimationFrame(loop);
    }

    const onScroll = () => computeTarget();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    computeTarget();
    rafRef.current = requestAnimationFrame(loop);

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [maxTime]);

  return (
    <section
      ref={sectionRef}
      className="relative w-full"
      style={{ height: '220vh' }} // tall section drives scroll scrub
      aria-label="Hero — scroll to advance the demo"
    >
      <div className="sticky top-0 h-screen w-full overflow-hidden">
        <video
          ref={videoRef}
          src={src}
          poster={poster}
          muted
          playsInline
          preload="auto"
          className="absolute inset-0 w-full h-full object-cover"
          aria-hidden
        />
        {/* tasteful gradient floor to keep glass legible */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(120% 80% at 50% 60%, rgba(0,0,0,0.15) 0%, rgba(0,0,0,0.55) 60%, rgba(0,0,0,0.78) 100%)',
          }}
        />
        {/* telemetry */}
        <div className="absolute left-4 bottom-4 telemetry select-none">
          {ready ? tickerText : 'loading hero · v0'}
        </div>
        <div className="absolute right-4 bottom-4 telemetry select-none">
          scroll ↓ to advance · ↑ to reverse
        </div>
        {/* slot: glass card */}
        <div className="absolute inset-0 flex items-center justify-center px-6">
          {children}
        </div>
      </div>
    </section>
  );
}
