'use client';
import { useEffect, useState } from 'react';
import { LogOut, Moon, Sun } from 'lucide-react';

type S = {
  theme: 'dark' | 'light';
  email: string | null;
  phone: string | null;
  card_last4: string | null;
  card_exp: string | null;
  credits: number;
  telemetry_visible: number;
};

export function SettingsClient({ initial }: { initial: S }) {
  const [s, setS] = useState<S>(initial);
  const [cardInput, setCardInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', s.theme);
    try { localStorage.setItem('ferrotype.theme', s.theme); } catch {}
  }, [s.theme]);

  async function save() {
    setBusy(true);
    setMsg(null);
    const r = await fetch('/api/settings', {
      method: 'PATCH',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        theme: s.theme,
        email: s.email,
        phone: s.phone,
        card_number: cardInput || undefined,
        card_exp: s.card_exp,
        telemetry_visible: !!s.telemetry_visible,
      }),
    });
    const j = await r.json();
    setBusy(false);
    if (!r.ok) {
      setMsg({ kind: 'err', text: j?.error || 'Failed' });
      return;
    }
    setMsg({ kind: 'ok', text: 'Saved.' });
    setCardInput('');
    const f = await fetch('/api/settings').then((r) => r.json());
    setS(f.settings);
  }

  return (
    <div className="space-y-5">
      {/* Theme */}
      <div className="card p-5">
        <div className="telemetry mb-3" style={{ color: 'var(--ink-dim)' }}>APPEARANCE</div>
        <div className="flex items-center gap-3">
          <button
            className="btn"
            onClick={() => setS({ ...s, theme: 'dark' })}
            style={{
              borderColor: s.theme === 'dark' ? 'rgba(255,106,26,0.5)' : 'var(--line)',
              background: s.theme === 'dark' ? 'rgba(255,106,26,0.08)' : undefined,
            }}
          >
            <Moon size={14} /> Dark
          </button>
          <button
            className="btn"
            onClick={() => setS({ ...s, theme: 'light' })}
            style={{
              borderColor: s.theme === 'light' ? 'rgba(255,106,26,0.5)' : 'var(--line)',
              background: s.theme === 'light' ? 'rgba(255,106,26,0.08)' : undefined,
            }}
          >
            <Sun size={14} /> Light
          </button>
          <div className="ml-auto telemetry" style={{ color: 'var(--ink-dim)' }}>
            theme persists in localStorage
          </div>
        </div>
      </div>

      {/* Credits */}
      <div className="card p-5">
        <div className="telemetry mb-3" style={{ color: 'var(--ink-dim)' }}>CREDITS</div>
        <div className="flex items-baseline gap-3">
          <div className="font-display text-5xl" style={{ letterSpacing: '-0.02em' }}>{s.credits}</div>
          <div className="text-[13px]" style={{ color: 'var(--ink-dim)' }}>credits available (1 credit = 1 generation)</div>
        </div>
        <div className="mt-3 h-2 w-full rounded-full overflow-hidden" style={{ background: 'var(--graphite)' }}>
          <div
            className="h-full"
            style={{
              width: `${Math.min(100, (s.credits / 30) * 100)}%`,
              background: 'linear-gradient(90deg, #5ee3d3, #ff6a1a)',
            }}
          />
        </div>
      </div>

      {/* Contact */}
      <div className="card p-5">
        <div className="telemetry mb-3" style={{ color: 'var(--ink-dim)' }}>CONTACT</div>
        <div className="grid md:grid-cols-2 gap-3">
          <div>
            <label className="label">Email</label>
            <input className="input" value={s.email || ''} onChange={(e) => setS({ ...s, email: e.target.value })} />
          </div>
          <div>
            <label className="label">Phone</label>
            <input className="input" value={s.phone || ''} onChange={(e) => setS({ ...s, phone: e.target.value })} />
          </div>
        </div>
      </div>

      {/* Billing (demo) */}
      <div className="card p-5">
        <div className="telemetry mb-3" style={{ color: 'var(--ink-dim)' }}>
          BILLING <span style={{ color: '#ffb892' }}>· DEMO ONLY</span>
        </div>
        <div className="grid md:grid-cols-[1fr_140px] gap-3">
          <div>
            <label className="label">Card number</label>
            <input
              className="input"
              placeholder={`•••• •••• •••• ${s.card_last4 || '4242'}`}
              value={cardInput}
              onChange={(e) => setCardInput(e.target.value)}
              inputMode="numeric"
              maxLength={19}
            />
          </div>
          <div>
            <label className="label">Expiration</label>
            <input
              className="input"
              placeholder="MM/YY"
              value={s.card_exp || ''}
              onChange={(e) => setS({ ...s, card_exp: e.target.value })}
              maxLength={7}
            />
          </div>
        </div>
        <div className="telemetry mt-3" style={{ color: 'var(--ink-dim)' }}>
          We never store full card numbers — only the last 4 digits are kept for the demo UI.
        </div>
      </div>

      {/* Telemetry pref */}
      <div className="card p-5">
        <div className="telemetry mb-3" style={{ color: 'var(--ink-dim)' }}>TELEMETRY OVERLAY</div>
        <label className="flex items-center gap-3 cursor-pointer text-[14px]">
          <input
            type="checkbox"
            checked={!!s.telemetry_visible}
            onChange={(e) => setS({ ...s, telemetry_visible: e.target.checked ? 1 : 0 })}
          />
          Show frame/time readout on the marketing hero and editor.
        </label>
      </div>

      <div className="flex items-center justify-between gap-3">
        <button
          className="btn"
          onClick={() => {
            try { localStorage.removeItem('ferrotype.theme'); } catch {}
            alert('Logged out (demo).');
            window.location.href = '/';
          }}
        >
          <LogOut size={14} /> Log out
        </button>
        <div className="flex items-center gap-3">
          {msg && (
            <div className="text-[13px]" style={{ color: msg.kind === 'ok' ? '#7ee787' : '#ff5b6b' }}>
              {msg.text}
            </div>
          )}
          <button className="btn btn-primary" onClick={save} disabled={busy}>
            {busy ? 'Saving…' : 'Save changes'}
          </button>
        </div>
      </div>
    </div>
  );
}
