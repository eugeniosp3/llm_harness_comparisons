'use client';

import { useEffect, useRef, useState } from 'react';
import { submitWaitlist } from '@/lib/actions';
import { ChevronDown, Mail, User, ShieldAlert, Sparkles, Receipt, ArrowRight, Check } from 'lucide-react';
import Link from 'next/link';

export default function LandingPage() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  
  // Waitlist form state
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [pending, setPending] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [ticketNumber, setTicketNumber] = useState<number | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Easing (lerp) variables for video scroll
  const scrollRatioRef = useRef(0);
  const currentVideoTimeRef = useRef(0);
  const videoDuration = 8.75; // Locked duration limit

  useEffect(() => {
    // 1. Scroll listener to calculate scroll ratio
    const handleScroll = () => {
      if (!containerRef.current) return;
      
      const scrollTop = window.scrollY;
      const docHeight = containerRef.current.scrollHeight - window.innerHeight;
      
      if (docHeight <= 0) return;
      
      // Calculate scroll ratio (capped 0 to 1)
      const ratio = Math.max(0, Math.min(1, scrollTop / docHeight));
      scrollRatioRef.current = ratio;
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    // Initial trigger
    handleScroll();

    // 2. requestAnimationFrame Loop for LERP (linear interpolation)
    let animationFrameId: number;
    
    const updateVideoFrame = () => {
      const video = videoRef.current;
      if (video && video.readyState >= 2) { // HAVE_CURRENT_DATA or higher
        const targetTime = scrollRatioRef.current * videoDuration;
        
        // Easing calculations: currentTime = current + (target - current) * easing
        // 0.08 offers a smooth, lag-free slide effect
        const diff = targetTime - currentVideoTimeRef.current;
        currentVideoTimeRef.current += diff * 0.08;
        
        // Cap the limits to prevent overshooting
        const cappedTime = Math.max(0, Math.min(videoDuration - 0.01, currentVideoTimeRef.current));
        
        // Set currentTime
        video.currentTime = cappedTime;
      }
      animationFrameId = requestAnimationFrame(updateVideoFrame);
    };

    animationFrameId = requestAnimationFrame(updateVideoFrame);

    return () => {
      window.removeEventListener('scroll', handleScroll);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  // Form Submit handler
  const handleWaitlistSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPending(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      const res = await submitWaitlist({ name, email });
      if (res.success) {
        setSuccessMsg('You have been successfully added to the waitlist!');
        setTicketNumber(res.count ?? null);
        setName('');
        setEmail('');
      } else {
        setErrorMsg(res.error || 'Failed to submit. Please try again.');
      }
    } catch {
      setErrorMsg('A system error occurred. Please check your connection.');
    } finally {
      setPending(false);
    }
  };

  return (
    <div ref={containerRef} className="relative min-h-[300vh] bg-[var(--background)] bg-radial-luxury">
      
      {/* Fixed Fullscreen Background Video Container */}
      <div className="fixed inset-0 -z-10 h-screen w-full overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-t from-[var(--background)] via-[var(--background)]/20 to-[var(--background)]/80 z-10" />
        <div className="absolute inset-0 bg-black/40 z-10" /> {/* Dimming layer for text legibility */}
        <video
          ref={videoRef}
          src="/resources/videomp_.mp4"
          preload="auto"
          muted
          playsInline
          className="h-full w-full object-cover"
          style={{ filter: 'contrast(1.1) brightness(0.85)' }}
        />
      </div>

      {/* Viewport 1: Pure Luxurious Hero Screen */}
      <div className="flex h-screen w-full flex-col items-center justify-center px-4 text-center">
        <div className="animate-fade-in space-y-6 max-w-3xl">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-4 py-1.5 text-xs font-semibold text-amber-400 uppercase tracking-widest">
            <Sparkles className="h-3 w-3" />
            Gemini Video Synthesis
          </div>
          <h1 className="font-outfit text-4xl sm:text-6xl lg:text-7xl font-bold tracking-tight text-white leading-none">
            Images in Motion,<br />
            <span className="text-gold-gradient bg-clip-text">Cinema in Real-Time</span>
          </h1>
          <p className="mx-auto max-w-xl text-zinc-300 text-sm sm:text-base leading-relaxed">
            Elevate static design elements into luxurious, seamless motion loops. Built for creators who demand F1 performance and Apple-grade elegance.
          </p>
        </div>

        <div className="absolute bottom-10 flex flex-col items-center gap-2 text-zinc-500 animate-bounce">
          <span className="text-xs font-medium uppercase tracking-widest text-zinc-400">Scroll to Explore</span>
          <ChevronDown className="h-5 w-5 text-amber-500" />
        </div>
      </div>

      {/* Viewport 2 & 3: Content Overlay Flow */}
      <div className="relative z-20 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pb-32 pt-20">
        
        {/* Core Glassmorphic Features Section */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Column 1: Info and Pricing structure (7 cols) */}
          <div className="lg:col-span-7 space-y-8">
            <div className="glass-panel rounded-2xl p-8 sm:p-10 shadow-2xl">
              <h2 className="font-outfit text-2xl sm:text-3xl font-semibold text-zinc-900 dark:text-white mb-4">
                The Creative Studio Pipeline
              </h2>
              <p className="text-zinc-600 dark:text-zinc-300 text-sm sm:text-base leading-relaxed mb-6">
                Transform any image, watch casing design, fabric style, or portrait layout into an 8.75-second loop. Built on the custom Gemini Omni engine, each creation maintains aesthetic consistency, perfect lighting, and fluid motion.
              </p>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4 border-t border-zinc-200 dark:border-white/5">
                <div>
                  <h4 className="text-amber-600 dark:text-amber-500 font-semibold text-sm mb-1">Adaptive Rendering</h4>
                  <p className="text-zinc-500 dark:text-zinc-400 text-xs leading-relaxed">
                    Frames are calculated with localized path-tracing, matching material properties like linen weave or gold polish.
                  </p>
                </div>
                <div>
                  <h4 className="text-amber-600 dark:text-amber-500 font-semibold text-sm mb-1">Steered Guidance</h4>
                  <p className="text-zinc-500 dark:text-zinc-400 text-xs leading-relaxed">
                    Steer your motion outputs using localized prompting, while maintaining strict luxury formatting checks.
                  </p>
                </div>
              </div>
            </div>

            {/* Pricing Section (Pay-per-use Credits) */}
            <div className="glass-panel rounded-2xl p-8 sm:p-10 shadow-2xl space-y-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Receipt className="h-5 w-5 text-amber-600 dark:text-amber-500" />
                  <h3 className="font-outfit text-xl font-semibold text-zinc-900 dark:text-white">Metered Credits</h3>
                </div>
                <span className="text-xs text-amber-600 dark:text-amber-400 bg-amber-500/10 border border-amber-500/20 px-2.5 py-1 rounded-full font-semibold">Pay-As-You-Use</span>
              </div>
              <p className="text-zinc-600 dark:text-zinc-300 text-xs sm:text-sm leading-relaxed">
                Simple, granular pricing. No recurring subscriptions or lock-ins. Buy tokens as you generate. **1 Render = 10 Credits**.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                <div className="rounded-xl border border-zinc-200 dark:border-white/5 bg-zinc-100/40 dark:bg-zinc-900/40 p-4 space-y-2 hover:border-amber-500/20 transition-all">
                  <span className="text-zinc-500 dark:text-zinc-400 text-[10px] font-semibold uppercase tracking-wider">Starter</span>
                  <div className="flex items-baseline gap-1">
                    <span className="font-outfit text-2xl font-bold text-zinc-900 dark:text-white">$19</span>
                    <span className="text-zinc-400 dark:text-zinc-500 text-xs">/one-off</span>
                  </div>
                  <p className="text-amber-600 dark:text-amber-400 font-semibold text-xs">100 Credits (10 Renders)</p>
                  <p className="text-[10px] text-zinc-500 leading-none">Perfect for trial concepts</p>
                </div>

                <div className="relative rounded-xl border border-amber-500/45 dark:border-amber-500/40 bg-zinc-100/80 dark:bg-zinc-900/60 p-4 space-y-2 shadow-lg shadow-amber-500/5 hover:scale-[1.02] transition-all">
                  <div className="absolute -top-2.5 right-3 bg-amber-500 text-zinc-950 font-bold text-[8px] uppercase px-2 py-0.5 rounded-full tracking-wider">Popular</div>
                  <span className="text-zinc-600 dark:text-zinc-300 text-[10px] font-semibold uppercase tracking-wider">Director</span>
                  <div className="flex items-baseline gap-1">
                    <span className="font-outfit text-2xl font-bold text-zinc-900 dark:text-white">$49</span>
                    <span className="text-zinc-500 dark:text-zinc-400 text-xs">/one-off</span>
                  </div>
                  <p className="text-amber-600 dark:text-amber-400 font-bold text-xs">300 Credits (30 Renders)</p>
                  <p className="text-[10px] text-zinc-600 dark:text-zinc-400 leading-none">Standard commercial size</p>
                </div>

                <div className="rounded-xl border border-zinc-200 dark:border-white/5 bg-zinc-100/40 dark:bg-zinc-900/40 p-4 space-y-2 hover:border-amber-500/20 transition-all">
                  <span className="text-zinc-500 dark:text-zinc-400 text-[10px] font-semibold uppercase tracking-wider">Studio</span>
                  <div className="flex items-baseline gap-1">
                    <span className="font-outfit text-2xl font-bold text-zinc-900 dark:text-white">$129</span>
                    <span className="text-zinc-400 dark:text-zinc-500 text-xs">/one-off</span>
                  </div>
                  <p className="text-amber-600 dark:text-amber-400 font-semibold text-xs">1000 Credits (100 Renders)</p>
                  <p className="text-[10px] text-zinc-500 leading-none">Enterprise & bulk batching</p>
                </div>
              </div>
            </div>
          </div>

          {/* Column 2: Exclusive Waitlist Form (5 cols) */}
          <div className="lg:col-span-5 sticky top-24">
            <div className="glass-panel rounded-2xl p-8 shadow-2xl border-t-amber-500/20 space-y-6">
              
              {/* Form header */}
              <div className="space-y-2">
                <h3 className="font-outfit text-xl font-bold text-zinc-900 dark:text-white tracking-tight">
                  Request Studio Access
                </h3>
                <p className="text-zinc-500 dark:text-zinc-400 text-xs leading-relaxed">
                  ANTIGRAVITY is currently invitation-only to maintain processing speeds. Sign up to receive your exclusive studio entry ticket.
                </p>
              </div>

              {!successMsg ? (
                <form onSubmit={handleWaitlistSubmit} className="space-y-4">
                  {/* Name field */}
                  <div className="space-y-1.5">
                    <label htmlFor="name" className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">Name</label>
                    <div className="relative">
                      <User className="absolute left-3 top-2.5 h-4.5 w-4.5 text-zinc-400 dark:text-zinc-500" />
                      <input
                        id="name"
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="your full name"
                        className="w-full rounded-lg border border-zinc-200 dark:border-white/10 bg-white/60 dark:bg-zinc-950/60 py-2.5 pl-10 pr-4 text-sm text-zinc-900 dark:text-white placeholder-zinc-400 dark:placeholder-zinc-500 focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500 transition-colors"
                      />
                    </div>
                  </div>

                  {/* Email field */}
                  <div className="space-y-1.5">
                    <label htmlFor="email" className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">Email Address</label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-2.5 h-4.5 w-4.5 text-zinc-400 dark:text-zinc-500" />
                      <input
                        id="email"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@domain.com"
                        className="w-full rounded-lg border border-zinc-200 dark:border-white/10 bg-white/60 dark:bg-zinc-950/60 py-2.5 pl-10 pr-4 text-sm text-zinc-900 dark:text-white placeholder-zinc-400 dark:placeholder-zinc-500 focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500 transition-colors"
                      />
                    </div>
                  </div>

                  {errorMsg && (
                    <div className="flex items-start gap-2 rounded-lg border border-red-500/20 bg-red-950/20 p-3 text-xs text-red-400">
                      <ShieldAlert className="h-4 w-4 shrink-0 text-red-500" />
                      <span>{errorMsg}</span>
                    </div>
                  )}

                  {/* Submit Button */}
                  <button
                    type="submit"
                    disabled={pending}
                    className="w-full flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-amber-600 to-amber-500 py-3 text-sm font-semibold text-white shadow-lg shadow-amber-600/10 hover:from-amber-500 hover:to-amber-400 active:scale-99 transition-all disabled:opacity-50 cursor-pointer"
                  >
                    {pending ? 'Securing Spot...' : 'Request Invitation'}
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </form>
              ) : (
                /* Ticket Success Display */
                <div className="relative overflow-hidden rounded-xl border border-amber-500/30 bg-gradient-to-b from-amber-950/20 to-[var(--background)] p-6 text-center space-y-4 animate-scale-in">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-amber-500/20 text-amber-600 dark:text-amber-400 border border-amber-500/30">
                    <Check className="h-6 w-6" />
                  </div>
                  <div className="space-y-1">
                    <h4 className="font-outfit text-lg font-bold text-zinc-900 dark:text-white">Waitlist Confirmed</h4>
                    <p className="text-zinc-500 dark:text-zinc-400 text-[11px] leading-relaxed">
                      We have reserved your invitation. Keep an eye on your inbox.
                    </p>
                  </div>
                  
                  {/* Digital Ticket Representation */}
                  <div className="border-t border-dashed border-zinc-200 dark:border-white/10 pt-4 mt-2">
                    <span className="text-[10px] uppercase font-bold text-zinc-400 dark:text-zinc-500 tracking-widest block">Access Token Card</span>
                    <div className="mt-2 inline-block bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-white/5 rounded-lg px-4 py-2 font-mono text-lg font-bold text-amber-500 tracking-wider">
                      ANTIGRAVITY-#{ticketNumber ? String(ticketNumber).padStart(4, '0') : '0001'}
                    </div>
                  </div>

                  <button
                    onClick={() => { setSuccessMsg(null); setTicketNumber(null); }}
                    className="text-xs text-zinc-500 hover:text-zinc-300 underline transition-colors"
                  >
                    Register another email
                  </button>
                </div>
              )}

              {/* Direct Studio Entry Link for testing (Requirement 3: Nav Menu open access) */}
              <div className="border-t border-zinc-200 dark:border-white/5 pt-4 text-center">
                <span className="text-[10px] text-zinc-400 dark:text-zinc-500 block mb-2">Internal Testing Access</span>
                <Link
                  href="/studio"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-600 dark:text-amber-500 hover:text-amber-500 hover:text-amber-400 transition-colors"
                >
                  Bypass and enter workspace
                  <ArrowRight className="h-3 w-3" />
                </Link>
              </div>

            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
