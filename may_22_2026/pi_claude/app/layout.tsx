import type { Metadata } from 'next';
import './globals.css';
import { ThemeBoot } from '@/components/ThemeBoot';
import { TopNav } from '@/components/TopNav';
import { BetaRibbon } from '@/components/BetaRibbon';

export const metadata: Metadata = {
  title: 'PI_CLAUDE_47 — A still, made motion.',
  description:
    'Turn a single image into a looping motion clip. Built for content calendars, hero reels, and atmosphere. Invite-only beta.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="dark" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,600;9..144,700&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap"
        />
      </head>
      <body>
        <ThemeBoot />
        <BetaRibbon />
        <TopNav />
        {children}
      </body>
    </html>
  );
}
