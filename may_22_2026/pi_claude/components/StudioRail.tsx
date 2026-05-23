'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { FolderKanban, Settings, HelpCircle, LogOut } from 'lucide-react';

const items = [
  { href: '/studio', label: 'Projects', icon: FolderKanban },
  { href: '/settings', label: 'Settings', icon: Settings },
];

export function StudioRail() {
  const path = usePathname() || '';
  return (
    <aside className="card p-3 sticky top-[80px] h-fit">
      <div className="telemetry px-2 pt-1 pb-2" style={{ color: 'var(--ink-dim)' }}>
        STUDIO
      </div>
      <nav className="flex flex-col gap-1">
        {items.map(({ href, label, icon: Icon }) => {
          const active = href === '/studio' ? path === '/studio' || path.startsWith('/studio/') : path.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className="flex items-center gap-2 px-2.5 py-2 rounded-lg text-[13.5px]"
              style={{
                color: active ? 'var(--ink)' : 'var(--ink-dim)',
                background: active ? 'rgba(255,255,255,0.06)' : 'transparent',
                border: active ? '1px solid var(--line)' : '1px solid transparent',
              }}
            >
              <Icon size={15} strokeWidth={1.6} />
              <span>{label}</span>
            </Link>
          );
        })}
      </nav>
      <div className="my-3 border-t" style={{ borderColor: 'var(--line)' }} />
      <button
        className="flex items-center gap-2 px-2.5 py-2 rounded-lg text-[13.5px] w-full"
        style={{ color: 'var(--ink-dim)' }}
        title="Help — how the editor works"
        onClick={() => window.dispatchEvent(new CustomEvent('ferrotype:help'))}
      >
        <HelpCircle size={15} strokeWidth={1.6} /> <span>Help</span>
      </button>
      <button
        className="flex items-center gap-2 px-2.5 py-2 rounded-lg text-[13.5px] w-full"
        style={{ color: 'var(--ink-dim)' }}
        onClick={() => {
          try { localStorage.removeItem('ferrotype.theme'); } catch {}
          alert('Logged out (demo).');
          window.location.href = '/';
        }}
      >
        <LogOut size={15} strokeWidth={1.6} /> <span>Log out</span>
      </button>
    </aside>
  );
}
