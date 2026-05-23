import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "PI_CODEX_55",
  description: "Invite-only studio for turning still images into cinematic motion assets."
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <div className="fixed left-4 top-4 z-50 hidden rounded-full border border-white/10 bg-black/30 px-4 py-2 text-xs font-bold uppercase tracking-[0.24em] text-white/80 backdrop-blur md:block">
          <Link href="/">PI_CODEX_55</Link>
        </div>
        {children}
      </body>
    </html>
  );
}
