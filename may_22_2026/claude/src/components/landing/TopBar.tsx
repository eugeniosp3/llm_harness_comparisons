"use client";
import Link from "next/link";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Logo } from "@/components/Logo";

export function TopBar() {
  return (
    <header className="fixed top-3 left-1/2 -translate-x-1/2 z-50 w-[min(94vw,1100px)]">
      <div className="glass glass-hairline rounded-2xl px-4 py-2.5 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 ring-ember rounded-md">
          <Logo withText />
          <span className="timecode ml-2 hidden sm:inline">v0.1</span>
        </Link>
        <nav className="flex items-center gap-1">
          <Link
            href="#features"
            className="hidden sm:inline-flex btn btn-ghost text-[12.5px]"
          >
            Features
          </Link>
          <Link
            href="#pricing"
            className="hidden sm:inline-flex btn btn-ghost text-[12.5px]"
          >
            Pricing
          </Link>
          <Link href="/studio" className="btn btn-ghost text-[12.5px]">
            Studio
          </Link>
          <ThemeToggle />
          <Link href="#waitlist" className="btn btn-primary text-[12.5px]">
            Request invite
          </Link>
        </nav>
      </div>
    </header>
  );
}

