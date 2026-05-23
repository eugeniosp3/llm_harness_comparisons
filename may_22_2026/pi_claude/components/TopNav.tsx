'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const links = [
  { href: '/', label: 'Home' },
  { href: '/studio', label: 'Studio' },
  { href: '/#pricing', label: 'Pricing' },
  { href: '/settings', label: 'Settings' },
];

export function TopNav() {
  const path = usePathname();
  const isHome = path === '/';
  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-40 ${isHome ? 'bg-transparent' : 'glass-strong'} px-6 py-3`}
      style={{ borderBottom: isHome ? 'none' : '1px solid var(--line)' }}
    >
      <div className="max-w-[1280px] mx-auto flex items-center justify-between gap-6">
        <Link href="/" className="flex items-center gap-2 group">
          <Mark />
          <span className="font-mono text-[13px] tracking-[0.06em]" style={{ letterSpacing: '0.06em' }}>
            PI_CLAUDE_47
          </span>
        </Link>
        <div className="hidden md:flex items-center gap-1">
          {links.map((l) => {
            const active =
              l.href === path ||
              (l.href !== '/' && path?.startsWith(l.href.replace('#pricing', '')));
            return (
              <Link
                key={l.href}
                href={l.href}
                className="px-3 py-1.5 rounded-md text-[13.5px] transition-colors"
                style={{
                  color: active ? 'var(--ink)' : 'var(--ink-dim)',
                  background: active ? 'rgba(255,255,255,0.06)' : 'transparent',
                }}
              >
                {l.label}
              </Link>
            );
          })}
        </div>
        <Link href="/#waitlist" className="btn btn-primary text-[13px] py-2 px-3">
          Join waitlist →
        </Link>
      </div>
    </nav>
  );
}

function Mark() {
  return (
    <svg width="22" height="22" viewBox="0 0 22 22" fill="none" aria-hidden>
      <rect x="1" y="1" width="20" height="20" rx="5" stroke="currentColor" strokeOpacity=".2" />
      <path d="M5 15 L11 5 L17 15 Z" stroke="#ff6a1a" strokeWidth="1.4" fill="rgba(255,106,26,0.12)" />
      <circle cx="11" cy="13" r="1.6" fill="#5ee3d3" />
    </svg>
  );
}
