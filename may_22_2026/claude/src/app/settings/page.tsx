"use client";
import { useEffect, useState } from "react";
import { StudioShell } from "@/components/studio/StudioShell";
import { CreditCard, Mail, Phone, Save, LogOut, Info, Check } from "lucide-react";
import type { UserRow } from "@/lib/db";

export default function SettingsPage() {
  const [me, setMe] = useState<UserRow | null>(null);
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [card, setCard] = useState("");
  const [exp, setExp] = useState("");
  const [cvc, setCvc] = useState("");
  const [savedAt, setSavedAt] = useState<number | null>(null);

  async function load() {
    const r = await fetch("/api/me").then((r) => r.json());
    setMe(r);
    setEmail(r?.email || "");
    setName(r?.name || "");
    setPhone(r?.contact_phone || "");
    setCard(r?.card_last4 ? "•••• •••• •••• " + r.card_last4 : "");
  }
  useEffect(() => {
    load();
  }, []);

  async function saveContact(e: React.FormEvent) {
    e.preventDefault();
    await fetch("/api/me", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, name, contact_phone: phone }),
    });
    setSavedAt(Date.now());
    load();
  }

  const [cardError, setCardError] = useState<string>("");

  async function savePayment(e: React.FormEvent) {
    e.preventDefault();
    const digits = card.replace(/\D/g, "");
    if (digits.length < 13 || digits.length > 19) {
      setCardError("Enter a valid card number (13-19 digits).");
      return;
    }
    if (!/^\d{2}\s*\/\s*\d{2}$/.test(exp)) {
      setCardError("Expiry must be MM/YY.");
      return;
    }
    if (!/^\d{3,4}$/.test(cvc)) {
      setCardError("CVC must be 3 or 4 digits.");
      return;
    }
    setCardError("");
    const last4 = digits.slice(-4);
    const r = await fetch("/api/me", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ card_last4: last4 }),
    });
    if (!r.ok) {
      const data = await r.json().catch(() => ({}));
      setCardError(data?.error || "Failed to save.");
      return;
    }
    setSavedAt(Date.now());
    setCard("•••• •••• •••• " + last4);
    setExp("");
    setCvc("");
    load();
  }

  function logOut() {
    if (!confirm("Log out? This will clear local theme/state.")) return;
    localStorage.removeItem("reel.theme");
    window.location.href = "/";
  }

  return (
    <StudioShell crumbs={[{ label: "Settings" }]}>
      <header className="mb-7">
        <p className="timecode opacity-60">account</p>
        <h1 className="font-display tracking-tighter font-semibold text-3xl mt-1">
          Settings
        </h1>
        <p className="text-bone/60 text-[13.5px] mt-1.5 max-w-md">
          Manage payment, contact, theme, and session. Accounts arrive with the
          invite cohort — for now, settings persist locally.
        </p>
      </header>

      <div className="glass-thin rounded-xl px-4 py-3 mb-6 flex items-start gap-3 text-[12.5px]">
        <Info size={14} className="text-ice mt-[2px] shrink-0" />
        <div className="text-bone/70 leading-relaxed">
          <strong className="text-bone">Preview mode.</strong> No real charges
          run yet; this surface stores only the last four digits locally so
          you can see how the flow will work. We'll wire payments live for the
          invite cohort.
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* CONTACT */}
        <form onSubmit={saveContact} className="glass-thin rounded-2xl p-5">
          <p className="timecode opacity-70 mb-1">contact</p>
          <h2 className="font-display tracking-tight text-xl font-semibold">
            Email & contact
          </h2>
          <p className="text-bone/55 text-[12.5px] mt-1">
            Where CLAUDE_CODE_CLI reaches you.
          </p>
          <div className="mt-5 space-y-3">
            <label className="block">
              <span className="text-[11px] timecode opacity-70 mb-1.5 block">
                Display name
              </span>
              <input
                className="field"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="What should we call you?"
              />
            </label>
            <label className="block">
              <span className="text-[11px] timecode opacity-70 mb-1.5 flex items-center gap-1.5">
                <Mail size={11} /> Email
              </span>
              <input
                type="email"
                className="field"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </label>
            <label className="block">
              <span className="text-[11px] timecode opacity-70 mb-1.5 flex items-center gap-1.5">
                <Phone size={11} /> Phone (optional)
              </span>
              <input
                className="field"
                value={phone}
                onChange={(e) => setPhone(e.target.value.slice(0, 32))}
                placeholder="+1 (555) 555-5555"
              />
            </label>
          </div>
          <div className="mt-5 flex items-center justify-between">
            <span className="timecode opacity-50">
              {savedAt ? "Saved." : "Updates immediately."}
            </span>
            <button type="submit" className="btn btn-primary">
              <Save size={13} /> Save
            </button>
          </div>
        </form>

        {/* PAYMENT */}
        <form onSubmit={savePayment} className="glass-thin rounded-2xl p-5">
          <p className="timecode opacity-70 mb-1">billing</p>
          <h2 className="font-display tracking-tight text-xl font-semibold">
            Payment method
          </h2>
          <p className="text-bone/55 text-[12.5px] mt-1">
            Stored locally — never sent to a real processor in preview mode.
          </p>
          <div className="mt-5 space-y-3">
            <label className="block">
              <span className="text-[11px] timecode opacity-70 mb-1.5 flex items-center gap-1.5">
                <CreditCard size={11} /> Card number
              </span>
              <input
                className="field font-mono tracking-wider"
                value={card}
                onChange={(e) => setCard(e.target.value)}
                placeholder="4242 4242 4242 4242"
                inputMode="numeric"
                autoComplete="cc-number"
              />
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className="block">
                <span className="text-[11px] timecode opacity-70 mb-1.5 block">
                  Expiry
                </span>
                <input
                  className="field"
                  value={exp}
                  onChange={(e) => setExp(e.target.value.slice(0, 5))}
                  placeholder="MM / YY"
                  autoComplete="cc-exp"
                />
              </label>
              <label className="block">
                <span className="text-[11px] timecode opacity-70 mb-1.5 block">
                  CVC
                </span>
                <input
                  className="field"
                  value={cvc}
                  onChange={(e) => setCvc(e.target.value.slice(0, 4))}
                  placeholder="•••"
                  autoComplete="cc-csc"
                />
              </label>
            </div>
            <div className="text-[11.5px] text-bone/55 timecode flex items-center gap-1.5 mt-1">
              <Info size={11} /> Preview only · no charge
            </div>
            {cardError && (
              <div className="text-ember text-[12.5px] mt-2">{cardError}</div>
            )}
          </div>
          <div className="mt-5 flex items-center justify-between">
            <span className="timecode opacity-50">
              Balance: {me?.credits ?? "—"} frames
            </span>
            <button type="submit" className="btn btn-primary">
              <Save size={13} /> Save card
            </button>
          </div>
        </form>
      </div>

      {/* SESSION */}
      <div className="glass-thin rounded-2xl p-5 mt-6">
        <p className="timecode opacity-70 mb-1">session</p>
        <h2 className="font-display tracking-tight text-xl font-semibold">
          Sign out
        </h2>
        <p className="text-bone/55 text-[12.5px] mt-1 max-w-md">
          CLAUDE_CODE_CLI is invite-only and doesn't have accounts yet. "Log out" here
          clears local state and returns you to the landing page.
        </p>
        <button onClick={logOut} className="btn mt-5">
          <LogOut size={13} /> Log out
        </button>
      </div>

      {savedAt && (
        <div className="fixed bottom-5 right-5 glass rounded-full px-3 py-1.5 timecode text-ice flex items-center gap-1.5">
          <Check size={11} /> Saved
        </div>
      )}
    </StudioShell>
  );
}
