"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";

export function SettingsPage() {
  const [theme, setTheme] = useState("dark");
  const [billingStatus, setBillingStatus] = useState("");
  useEffect(() => {
    document.documentElement.classList.toggle("light", theme === "light");
  }, [theme]);

  function submitBilling(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBillingStatus("Payment method form validated. Prototype does not transmit or store card details.");
    event.currentTarget.reset();
  }

  return (
    <main className="min-h-screen px-5 py-20 md:px-8">
      <div className="mx-auto max-w-5xl space-y-6">
        <nav className="flex gap-3 text-sm text-zinc-400"><Link href="/">Landing</Link><Link href="/studio">Studio</Link></nav>
        <header className="glass rounded-[2rem] p-8">
          <p className="text-xs font-black uppercase tracking-[0.28em] text-amber-300">Global settings</p>
          <h1 className="mt-3 text-5xl font-black tracking-[-0.06em] md:text-7xl">Settings</h1>
          <p className="mt-4 text-zinc-400">No login is enabled in this MVP, so settings are available directly from nav.</p>
        </header>
        <section className="grid gap-5 md:grid-cols-2">
          <article className="glass rounded-[2rem] p-6 md:col-span-2">
            <h2 className="text-2xl font-black">Change credit card</h2>
            <p className="mt-2 text-sm text-zinc-400">Prototype-only billing form. It satisfies the settings workflow but does not transmit or store card details.</p>
            <form onSubmit={submitBilling} className="mt-5 grid gap-4 md:grid-cols-4">
              <label className="text-sm font-bold md:col-span-2">Cardholder<input className="input mt-2" name="cardholder" autoComplete="off" required /></label>
              <label className="text-sm font-bold md:col-span-2">Card number<input className="input mt-2" name="cardNumber" inputMode="numeric" autoComplete="off" placeholder="4242 4242 4242 4242" minLength={12} required /></label>
              <label className="text-sm font-bold">Expiry<input className="input mt-2" name="expiry" autoComplete="off" placeholder="MM/YY" required /></label>
              <label className="text-sm font-bold">CVC<input className="input mt-2" name="cvc" inputMode="numeric" autoComplete="off" placeholder="123" minLength={3} maxLength={4} required /></label>
              <label className="text-sm font-bold md:col-span-2">Billing email<input className="input mt-2" name="billingEmail" type="email" autoComplete="email" required /></label>
              <button className="btn-primary rounded-full px-5 py-3 md:col-span-4">Update payment method</button>
            </form>
            {billingStatus && <p className="mt-4 text-sm text-cyan-200" role="status">{billingStatus}</p>}
          </article>
          <article className="glass rounded-[2rem] p-6">
            <h2 className="text-2xl font-black">Theme</h2>
            <div className="mt-5 flex rounded-full border border-white/10 bg-white/5 p-1">
              {['dark', 'light'].map((item) => <button key={item} onClick={() => setTheme(item)} className={`flex-1 rounded-full px-5 py-3 font-bold capitalize ${theme === item ? 'btn-primary' : ''}`}>{item}</button>)}
            </div>
          </article>
          <article className="glass rounded-[2rem] p-6">
            <h2 className="text-2xl font-black">Contact</h2>
            <div className="mt-5 grid gap-4">
              <label className="text-sm font-bold">Email<input className="input mt-2" type="email" placeholder="you@studio.com" /></label>
              <label className="text-sm font-bold">Phone<input className="input mt-2" placeholder="Optional" /></label>
              <label className="text-sm font-bold">Company<input className="input mt-2" placeholder="Optional" /></label>
            </div>
          </article>
          <article className="glass rounded-[2rem] p-6 md:col-span-2">
            <h2 className="text-2xl font-black">Session</h2>
            <p className="mt-2 text-zinc-400">Logout is a navigation affordance only because accounts are disabled.</p>
            <Link href="/" className="btn-secondary mt-5 inline-flex rounded-full px-5 py-3">Log out</Link>
          </article>
        </section>
      </div>
    </main>
  );
}
