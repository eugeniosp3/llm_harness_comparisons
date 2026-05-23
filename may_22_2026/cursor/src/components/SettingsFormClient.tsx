"use client";

import { useState } from "react";
import { GlassPanel } from "@/components/GlassPanel";
import { ThemeSync } from "@/components/ThemeSync";
import { CreditsBadge } from "@/components/CreditsBadge";
import type { SettingsRow } from "@/lib/db";

export function SettingsFormClient({
  initialSettings,
}: {
  initialSettings: SettingsRow;
}) {
  const [settings, setSettings] = useState(initialSettings);
  const [cardNumber, setCardNumber] = useState("");
  const [saved, setSaved] = useState(false);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: settings.email,
        phone: settings.phone,
        theme: settings.theme,
        card_last4: cardNumber.slice(-4),
      }),
    });
    const next = await res.json();
    setSettings(next);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  async function topUp() {
    const res = await fetch("/api/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ topup_credits: 50 }),
    });
    const next = await res.json();
    setSettings(next);
  }

  function logout() {
    alert("Logout is a demo stub — no auth in this build.");
  }

  return (
    <>
      <ThemeSync theme={settings.theme} />
      <GlassPanel className="mt-8">
        <div className="mb-5 flex items-center justify-between gap-3">
          <p className="text-sm text-zinc-400">Account & billing</p>
          <CreditsBadge balance={settings.credits_balance} />
        </div>
        <form onSubmit={save} className="space-y-5">
          <label className="block text-sm">
            <span className="mb-2 block text-zinc-400">Email</span>
            <input
              className="field"
              type="email"
              value={settings.email}
              onChange={(e) =>
                setSettings({ ...settings, email: e.target.value })
              }
            />
          </label>
          <label className="block text-sm">
            <span className="mb-2 block text-zinc-400">Phone</span>
            <input
              className="field"
              value={settings.phone}
              onChange={(e) =>
                setSettings({ ...settings, phone: e.target.value })
              }
            />
          </label>
          <label className="block text-sm">
            <span className="mb-2 block text-zinc-400">Theme</span>
            <select
              className="field"
              value={settings.theme}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  theme: e.target.value as "light" | "dark",
                })
              }
            >
              <option value="dark">Dark</option>
              <option value="light">Light</option>
            </select>
          </label>
          <label className="block text-sm">
            <span className="mb-2 block text-zinc-400">Credit card</span>
            <input
              className="field"
              placeholder="4242 4242 4242 4242"
              value={cardNumber}
              onChange={(e) => setCardNumber(e.target.value)}
            />
            {settings.card_last4 ? (
              <span className="mt-2 block text-xs text-zinc-500">
                Saved ending in {settings.card_last4}
              </span>
            ) : null}
          </label>
          <div className="flex flex-wrap gap-3">
            <button
              type="submit"
              className="rounded-2xl bg-[#e08a2e] px-5 py-3 text-sm font-medium text-black"
            >
              Save changes
            </button>
            <button
              type="button"
              onClick={topUp}
              className="rounded-2xl border border-[#e08a2e]/40 px-5 py-3 text-sm text-[#e08a2e]"
            >
              Top up 50 credits
            </button>
            <button
              type="button"
              onClick={logout}
              className="rounded-2xl border border-white/15 px-5 py-3 text-sm"
            >
              Log out
            </button>
          </div>
          {saved ? (
            <p className="text-sm text-emerald-400">Settings saved.</p>
          ) : null}
        </form>
      </GlassPanel>
    </>
  );
}
