"use client";

import { useState } from "react";
import { CreditCard, Moon, Sun, User, LogOut, Lock } from "lucide-react";

export default function SettingsPage() {
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [email, setEmail] = useState("");
  const [contact, setContact] = useState("");

  // Credit card form state
  const [cardName, setCardName] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvc, setCardCvc] = useState("");
  const [cardSaved, setCardSaved] = useState(false);

  function formatCardNumber(v: string) {
    const digits = v.replace(/\D/g, "").slice(0, 16);
    return digits.replace(/(\d{4})(?=\d)/g, "$1 ");
  }

  function formatExpiry(v: string) {
    const digits = v.replace(/\D/g, "").slice(0, 4);
    if (digits.length >= 3) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
    return digits;
  }

  function handleSaveCard(e: React.FormEvent) {
    e.preventDefault();
    setCardSaved(true);
    setTimeout(() => setCardSaved(false), 2000);
  }

  return (
    <div className="max-w-xl mx-auto px-6 py-8">
      <h1 className="text-2xl font-semibold tracking-tight mb-8">Settings</h1>

      <div className="flex flex-col gap-6">
        {/* Theme */}
        <div className="glass rounded-xl p-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {theme === "dark" ? <Moon size={18} className="text-cyan" /> : <Sun size={18} className="text-amber" />}
              <div>
                <p className="text-sm font-medium">Theme</p>
                <p className="text-xs text-text-tertiary">Choose your preferred appearance</p>
              </div>
            </div>
            <div className="flex bg-elevated rounded-lg p-1">
              <button
                onClick={() => setTheme("dark")}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${theme === "dark" ? "bg-border text-text-primary" : "text-text-tertiary"}`}
              >
                Dark
              </button>
              <button
                onClick={() => setTheme("light")}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${theme === "light" ? "bg-border text-text-primary" : "text-text-tertiary"}`}
              >
                Light
              </button>
            </div>
          </div>
        </div>

        {/* Contact Info */}
        <div className="glass rounded-xl p-5">
          <div className="flex items-center gap-3 mb-4">
            <User size={18} className="text-cyan" />
            <p className="text-sm font-medium">Contact Information</p>
          </div>
          <div className="flex flex-col gap-3">
            <div>
              <label className="text-xs text-text-tertiary mb-1 block">Email</label>
              <input
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="your@email.com"
                className="w-full bg-elevated border border-border rounded-lg px-3 py-2.5 text-sm outline-none focus:border-cyan transition-colors"
              />
            </div>
            <div>
              <label className="text-xs text-text-tertiary mb-1 block">Other contact info</label>
              <input
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                placeholder="Phone, social, etc."
                className="w-full bg-elevated border border-border rounded-lg px-3 py-2.5 text-sm outline-none focus:border-cyan transition-colors"
              />
            </div>
            <button className="self-start px-4 py-2 rounded-lg bg-cyan text-void text-sm font-semibold hover:opacity-90 transition-opacity">
              Save
            </button>
          </div>
        </div>

        {/* Credit Card Form */}
        <div className="glass rounded-xl p-5">
          <div className="flex items-center gap-3 mb-5">
            <CreditCard size={18} className="text-cyan" />
            <div>
              <p className="text-sm font-medium">Payment Method</p>
              <p className="text-xs text-text-tertiary">Demo mode — no real transactions</p>
            </div>
          </div>

          <form onSubmit={handleSaveCard} className="flex flex-col gap-3">
            <div>
              <label className="text-xs text-text-tertiary mb-1 block">Name on card</label>
              <input
                value={cardName}
                onChange={(e) => setCardName(e.target.value)}
                placeholder="John Doe"
                className="w-full bg-elevated border border-border rounded-lg px-3 py-2.5 text-sm outline-none focus:border-cyan transition-colors"
              />
            </div>
            <div>
              <label className="text-xs text-text-tertiary mb-1 block">Card number</label>
              <input
                value={cardNumber}
                onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                placeholder="4242 4242 4242 4242"
                maxLength={19}
                className="w-full bg-elevated border border-border rounded-lg px-3 py-2.5 text-sm outline-none focus:border-cyan transition-colors font-mono"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-text-tertiary mb-1 block">Expiry (MM/YY)</label>
                <input
                  value={cardExpiry}
                  onChange={(e) => setCardExpiry(formatExpiry(e.target.value))}
                  placeholder="12/27"
                  maxLength={5}
                  className="w-full bg-elevated border border-border rounded-lg px-3 py-2.5 text-sm outline-none focus:border-cyan transition-colors font-mono"
                />
              </div>
              <div>
                <label className="text-xs text-text-tertiary mb-1 block">CVC</label>
                <div className="relative">
                  <input
                    value={cardCvc}
                    onChange={(e) => setCardCvc(e.target.value.replace(/\D/g, "").slice(0, 4))}
                    placeholder="123"
                    maxLength={4}
                    className="w-full bg-elevated border border-border rounded-lg px-3 py-2.5 text-sm outline-none focus:border-cyan transition-colors font-mono"
                  />
                  <Lock size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-text-tertiary" />
                </div>
              </div>
            </div>
            <button
              type="submit"
              disabled={cardSaved}
              className="self-start px-4 py-2 rounded-lg bg-cyan text-void text-sm font-semibold hover:opacity-90 transition-opacity disabled:opacity-60 flex items-center gap-2"
            >
              {cardSaved ? (
                <>Card saved (demo)</>
              ) : (
                <>Save card</>
              )}
            </button>
          </form>
        </div>

        {/* Logout */}
        <button className="flex items-center gap-2 text-burnt text-sm font-medium hover:opacity-80 transition-opacity self-start">
          <LogOut size={16} />
          Log out
        </button>
      </div>
    </div>
  );
}
