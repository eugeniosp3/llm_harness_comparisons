import { getDb } from '@/lib/db';
import { SettingsClient } from '@/components/SettingsClient';

export const dynamic = 'force-dynamic';

export default function SettingsPage() {
  const db = getDb();
  const settings: any = db.prepare("SELECT * FROM settings WHERE user_id='guest'").get();
  return (
    <div className="min-h-screen pt-[80px] bg-grid">
      <div className="max-w-[860px] mx-auto px-4 md:px-6 py-8 space-y-6">
        <div>
          <div className="telemetry mb-1" style={{ color: 'var(--ink-dim)' }}>SETTINGS</div>
          <h1 className="font-display text-3xl md:text-4xl tracking-tight" style={{ letterSpacing: '-0.02em' }}>
            Preferences
          </h1>
          <p className="text-[14px] mt-1" style={{ color: 'var(--ink-dim)' }}>
            Appearance, contact, billing. Billing fields are demo only — no real card is processed.
          </p>
        </div>
        <SettingsClient initial={settings} />
      </div>
    </div>
  );
}
