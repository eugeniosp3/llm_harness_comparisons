import type { Metadata } from "next";
import "./globals.css";
import { ThemeBoot } from "@/components/ThemeBoot";

export const metadata: Metadata = {
  title: "CLAUDE_CODE_CLI — Stills, in motion.",
  description:
    "CLAUDE_CODE_CLI turns still images into short, loop-friendly motion assets. Backgrounds, content B-roll, and visual texture from a single upload.",
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"
  ),
  openGraph: {
    title: "CLAUDE_CODE_CLI — Stills, in motion.",
    description:
      "Image-to-video for backgrounds, content, and visual texture. Invite-only.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <head>
        <ThemeBoot />
      </head>
      <body className="min-h-screen antialiased font-sans bg-ink text-bone">
        {children}
      </body>
    </html>
  );
}
