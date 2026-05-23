'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { getSettings } from '@/lib/actions';
import { Sparkles, Settings as SettingsIcon, LayoutGrid, Home } from 'lucide-react';

export default function Navigation() {
  const pathname = usePathname();
  const [credits, setCredits] = useState<number | null>(null);

  useEffect(() => {
    async function loadSettings() {
      try {
        const s = await getSettings();
        setCredits(s.credits);
      } catch (err) {
        console.error(err);
      }
    }
    loadSettings();
    // Poll credits every 5 seconds to keep it updated as operations deduct credits
    const interval = setInterval(loadSettings, 5000);
    return () => clearInterval(interval);
  }, [pathname]); // Reload when path changes

  const links = [
    { href: '/', label: 'Home', icon: Home },
    { href: '/studio', label: 'Studio', icon: LayoutGrid },
    { href: '/settings', label: 'Settings', icon: SettingsIcon },
  ];

  return (
    <header className="sticky top-0 z-50 w-full border-b border-zinc-200 dark:border-white/10 bg-white/70 dark:bg-zinc-950/70 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand Logo */}
        <Link href="/" className="flex items-center gap-2 group">
          <div className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-amber-500/30 bg-gradient-to-br from-zinc-100 to-white dark:from-zinc-900 dark:to-zinc-950 text-amber-500 shadow-md transition-all group-hover:border-amber-500/50">
            <Sparkles className="h-5 w-5 animate-pulse" />
            <div className="absolute inset-0 -z-10 rounded-lg bg-amber-500/10 opacity-0 blur-sm transition-opacity group-hover:opacity-100" />
          </div>
          <span className="font-outfit text-lg font-bold tracking-tight text-zinc-900 dark:text-white transition-colors group-hover:text-amber-400">
            ANTI<span className="text-amber-500">GRAVITY</span>
          </span>
        </Link>

        {/* Desktop Nav Links */}
        <nav className="hidden md:flex items-center gap-6">
          {links.map((link) => {
            const Icon = link.icon;
            const isActive = pathname === link.href || (link.href !== '/' && pathname.startsWith(link.href));
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`flex items-center gap-1.5 text-sm font-medium transition-colors ${
                  isActive
                    ? 'text-amber-500'
                    : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white'
                }`}
              >
                <Icon className="h-4 w-4" />
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Credits Badge / Status */}
        <div className="flex items-center gap-4">
          <div className="relative flex items-center gap-1.5 rounded-full border border-amber-500/20 bg-amber-500/5 dark:bg-amber-950/20 px-3.5 py-1.5 text-xs font-semibold text-amber-600 dark:text-amber-400 shadow-[0_0_15px_rgba(224,144,48,0.05)]">
            <div className="h-1.5 w-1.5 rounded-full bg-amber-500 animate-pulse" />
            <span>
              {credits !== null ? `${credits} Credits` : 'Loading...'}
            </span>
            <div className="absolute inset-0 rounded-full bg-amber-500/5 filter blur-xs animate-pulse pointer-events-none" />
          </div>

          {/* Quick link to Studio button */}
          {pathname !== '/studio' && !pathname.startsWith('/studio') && (
            <Link
              href="/studio"
              className="hidden sm:inline-flex items-center justify-center rounded-lg bg-gradient-to-r from-amber-600 to-amber-500 px-4 py-1.5 text-sm font-semibold text-white shadow-md hover:from-amber-500 hover:to-amber-400 transition-all active:scale-95"
            >
              Enter Studio
            </Link>
          )}
        </div>
      </div>

      {/* Mobile Nav Links (Sticky bottom style or top row) */}
      <div className="md:hidden flex items-center justify-around border-t border-zinc-200 dark:border-white/5 py-2.5 bg-white/90 dark:bg-zinc-950/90">
        {links.map((link) => {
          const Icon = link.icon;
          const isActive = pathname === link.href || (link.href !== '/' && pathname.startsWith(link.href));
          return (
            <Link
              key={link.href}
              href={link.href}
              className={`flex flex-col items-center gap-1 text-[10px] font-medium transition-colors ${
                isActive ? 'text-amber-500' : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white'
              }`}
            >
              <Icon className="h-4 w-4" />
              {link.label}
            </Link>
          );
        })}
      </div>
    </header>
  );
}
