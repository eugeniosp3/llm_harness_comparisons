"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  LayoutGrid,
  Settings as SettingsIcon,
  LogOut,
  CircleUserRound,
  ChevronRight,
} from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Logo } from "@/components/Logo";

type Me = {
  email: string;
  name: string | null;
  credits: number;
};

export function StudioShell({
  children,
  crumbs,
}: {
  children: React.ReactNode;
  crumbs?: { href?: string; label: string }[];
}) {
  const pathname = usePathname();
  const [me, setMe] = useState<Me | null>(null);

  useEffect(() => {
    fetch("/api/me").then((r) => r.json()).then(setMe).catch(() => {});
  }, []);

  return (
    <div className="min-h-screen flex bg-ink text-bone">
      {/* Sidebar */}
      <aside className="w-[232px] shrink-0 hidden md:flex flex-col border-r border-white/5 bg-graphite/60">
        <div className="px-5 pt-5 pb-3">
          <Link href="/" className="flex items-center gap-2 ring-ember rounded-md">
            <Logo withText />
            <span className="timecode ml-1.5 opacity-70">studio</span>
          </Link>
        </div>

        <nav className="px-3 py-2 space-y-0.5">
          <SideLink
            href="/studio"
            label="All Projects"
            Icon={LayoutGrid}
            active={pathname === "/studio" || pathname.startsWith("/studio/")}
          />
          <SideLink
            href="/settings"
            label="Settings"
            Icon={SettingsIcon}
            active={pathname.startsWith("/settings")}
          />
        </nav>

        <div className="mt-auto p-3 space-y-2">
          <div className="glass-thin rounded-xl p-3">
            <div className="flex items-center gap-2.5">
              <div className="h-7 w-7 rounded-full bg-white/10 grid place-items-center">
                <CircleUserRound size={15} className="text-bone/70" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-[12.5px] truncate">
                  {me?.name || me?.email || "You"}
                </div>
                <div className="timecode opacity-60">
                  {me?.credits ?? "—"} frames
                </div>
              </div>
            </div>
          </div>
          <div className="flex items-center justify-between gap-1">
            <ThemeToggle className="flex-1 justify-center" />
            <button
              onClick={() => {
                localStorage.removeItem("reel.theme");
                window.location.href = "/";
              }}
              className="btn btn-ghost ring-ember"
              aria-label="Log out"
              title="Log out (preview)"
            >
              <LogOut size={14} />
            </button>
          </div>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 min-w-0 flex flex-col">
        {crumbs && crumbs.length > 0 && (
          <div className="border-b border-white/5 px-6 py-3 bg-ink/80 backdrop-blur">
            <div className="flex items-center gap-1.5 text-[12.5px] text-bone/60">
              {crumbs.map((c, i) => (
                <span key={i} className="flex items-center gap-1.5">
                  {i > 0 && <ChevronRight size={12} className="opacity-60" />}
                  {c.href ? (
                    <Link href={c.href} className="hover:text-bone">
                      {c.label}
                    </Link>
                  ) : (
                    <span className="text-bone">{c.label}</span>
                  )}
                </span>
              ))}
            </div>
          </div>
        )}
        <div className="flex-1 px-6 py-7 fade-in">{children}</div>
      </main>
    </div>
  );
}

function SideLink({
  href,
  label,
  Icon,
  active,
}: {
  href: string;
  label: string;
  Icon: React.ComponentType<{ size?: number; className?: string }>;
  active?: boolean;
}) {
  return (
    <Link
      href={href}
      className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px] transition ${
        active
          ? "bg-white/[0.06] text-bone"
          : "text-bone/65 hover:text-bone hover:bg-white/[0.04]"
      }`}
    >
      <Icon size={15} className={active ? "text-ember" : ""} />
      <span>{label}</span>
    </Link>
  );
}
