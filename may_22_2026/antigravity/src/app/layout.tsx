import type { Metadata } from 'next';
import { Inter, Outfit } from 'next/font/google';
import './globals.css';
import Navigation from '@/components/Navigation';
import { getSettings } from '@/lib/actions';

const inter = Inter({
  variable: '--font-sans',
  subsets: ['latin'],
});

const outfit = Outfit({
  variable: '--font-outfit',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'ANTIGRAVITY',
  description: 'Elevate your static assets into premium cinematic background videos using our state-of-the-art video model.',
};

export const dynamic = 'force-dynamic';

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  let settings;
  try {
    settings = await getSettings();
  } catch (e) {
    console.error('Failed to load settings in root layout:', e);
    // Fallback default setting (dark mode enabled)
    settings = { darkMode: 1 };
  }

  const themeClass = settings.darkMode === 1 ? 'dark' : '';

  return (
    <html
      lang="en"
      className={`${inter.variable} ${outfit.variable} h-full antialiased ${themeClass}`}
    >
      <body className="min-h-full flex flex-col bg-[var(--background)] text-[var(--foreground)] font-sans transition-colors duration-200 selection:bg-amber-500/20 selection:text-amber-400">
        <Navigation />
        <main className="flex-1 flex flex-col">{children}</main>
      </body>
    </html>
  );
}

