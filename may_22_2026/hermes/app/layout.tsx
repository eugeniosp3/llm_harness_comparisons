import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'HERMES',
  description: 'Invite-only image-to-video motion studio for premium creators.'
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en" data-scroll-behavior="smooth"><body>{children}</body></html>;
}
