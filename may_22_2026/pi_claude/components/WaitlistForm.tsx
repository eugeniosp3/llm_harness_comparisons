'use client';
import { useState } from 'react';

export function WaitlistForm() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [useCase, setUseCase] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);

  const valid = name.trim().length > 0 && /.+@.+\..+/.test(email);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!valid || busy) return;
    setBusy(true);
    setMsg(null);
    try {
      const r = await fetch('/api/waitlist', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ name, email, use_case: useCase }),
      });
      const j = await r.json();
      if (!r.ok) throw new Error(j?.error || 'Something went wrong');
      setMsg({ kind: 'ok', text: 'You’re on the list. We’ll be in touch.' });
      setName('');
      setEmail('');
      setUseCase('');
    } catch (err: any) {
      setMsg({ kind: 'err', text: err.message || 'Failed to submit' });
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="grid gap-4 md:grid-cols-[1fr_1fr_1.4fr_auto] items-end">
      <div>
        <label className="label" htmlFor="wl-name">Name</label>
        <input
          id="wl-name"
          className="input"
          placeholder="Your name"
          value={name}
          maxLength={80}
          onChange={(e) => setName(e.target.value)}
        />
      </div>
      <div>
        <label className="label" htmlFor="wl-email">Email</label>
        <input
          id="wl-email"
          className="input"
          type="email"
          placeholder="you@studio.com"
          value={email}
          maxLength={120}
          onChange={(e) => setEmail(e.target.value)}
        />
      </div>
      <div>
        <label className="label" htmlFor="wl-uc">Use case (optional)</label>
        <input
          id="wl-uc"
          className="input"
          placeholder="Hero loops for our marketing site"
          value={useCase}
          maxLength={200}
          onChange={(e) => setUseCase(e.target.value)}
        />
      </div>
      <button className="btn btn-primary h-[42px]" disabled={!valid || busy}>
        {busy ? 'Sending…' : 'Request access'}
      </button>
      {msg && (
        <div
          className="md:col-span-4 text-sm"
          style={{ color: msg.kind === 'ok' ? 'var(--cyan2, #5ee3d3)' : '#ff5b6b' }}
          role="status"
        >
          {msg.text}
        </div>
      )}
    </form>
  );
}
