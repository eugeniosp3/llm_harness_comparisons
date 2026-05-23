"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CreditsBadge } from "@/components/CreditsBadge";
import { cn } from "@/lib/utils";

const links = [
  { href: "/", label: "Landing" },
  { href: "/studio", label: "Studio" },
  { href: "/settings", label: "Settings" },
];

export function AppNav({ creditsBalance }: { creditsBalance: number }) {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-50 border-b border-[var(--glass-border)] bg-[var(--background)]/80 backdrop-blur-xl texture-weave">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-5 py-4">
        <Link href="/" className="text-sm font-semibold tracking-[0.2em] uppercase">
          Lumina
        </Link>
        <div className="flex items-center gap-3">
          <CreditsBadge balance={creditsBalance} />
          <nav className="flex items-center gap-1 rounded-full border border-white/10 bg-white/5 p-1">
            {links.map((link) => {
              const active =
                link.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "rounded-full px-3 py-2 text-sm transition sm:px-4",
                    active
                      ? "bg-white/15 text-white"
                      : "text-zinc-400 hover:text-white",
                  )}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>
        </div>
      </div>
    </header>
  );
}
