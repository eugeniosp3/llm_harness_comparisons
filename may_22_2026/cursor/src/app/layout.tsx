import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { AppNav } from "@/components/AppNav";
import { ThemeSync } from "@/components/ThemeSync";
import { getSettings } from "@/lib/data";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "CURSOR",
  description:
    "Turn still images into cinematic ambient video for backgrounds and content.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const settings = getSettings();

  return (
    <html
      lang="en"
      data-theme={settings.theme ?? "dark"}
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full">
        <ThemeSync theme={settings.theme ?? "dark"} />
        <AppNav creditsBalance={settings.credits_balance ?? 200} />
        {children}
      </body>
    </html>
  );
}
