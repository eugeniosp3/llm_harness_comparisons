import Link from 'next/link';
import { StudioRail } from '@/components/StudioRail';

export default function StudioLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-grid" style={{ paddingTop: 64 }}>
      <div className="max-w-[1280px] mx-auto px-4 md:px-6 grid md:grid-cols-[220px_1fr] gap-4 md:gap-6 py-6">
        <StudioRail />
        <main className="min-w-0">{children}</main>
      </div>
    </div>
  );
}
