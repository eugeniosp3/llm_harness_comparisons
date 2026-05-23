'use client';

import { useState, useEffect } from 'react';
import { Settings, updateSettings, addCredits, resetDatabase } from '@/lib/actions';
import { 
  User, CreditCard, Moon, Sun, LogOut, Check, Loader2, 
  ShieldCheck, AlertCircle, Sparkles, Coins 
} from 'lucide-react';
import { useRouter } from 'next/navigation';

interface SettingsDashboardProps {
  initialSettings: Settings;
}

export default function SettingsDashboard({ initialSettings }: SettingsDashboardProps) {
  const router = useRouter();
  const [settings, setSettings] = useState<Settings>(initialSettings);

  // Form states
  const [contactName, setContactName] = useState(settings.contactName);
  const [email, setEmail] = useState(settings.email);
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [profileSuccess, setProfileSuccess] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);

  // Billing states
  const [cardNumber, setCardNumber] = useState('');
  const [cardName, setCardName] = useState(settings.contactName);
  const [expiry, setExpiry] = useState('');
  const [cvc, setCvc] = useState('');
  const [isSavingCard, setIsSavingCard] = useState(false);
  const [cardSuccess, setCardSuccess] = useState(false);
  const [cardError, setCardError] = useState<string | null>(null);

  // Credits states
  const [isAddingCredits, setIsAddingCredits] = useState<number | null>(null);
  const [creditsSuccess, setCreditsSuccess] = useState<string | null>(null);

  // Theme states
  const [darkMode, setDarkMode] = useState(settings.darkMode === 1);

  // Logout/Reset modal
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [isResetting, setIsResetting] = useState(false);

  // Computed card details for interactive card mock as derived state
  const cleanNumber = cardNumber.replace(/\D/g, '');
  const detectedBrand = cleanNumber.length > 0
    ? (cleanNumber.startsWith('4')
        ? 'Visa'
        : /^5[1-5]/.test(cleanNumber)
          ? 'Mastercard'
          : /^3[47]/.test(cleanNumber)
            ? 'Amex'
            : 'Card')
    : settings.cardBrand;

  const detectedLast4 = cleanNumber.length >= 4
    ? cleanNumber.slice(-4)
    : (cleanNumber.length > 0 ? '••••' : settings.cardLast4);

  // Synchronize darkMode class on body/html
  useEffect(() => {
    const root = window.document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
      root.style.colorScheme = 'dark';
    } else {
      root.classList.remove('dark');
      root.style.colorScheme = 'light';
    }
  }, [darkMode]);

  // Save profile information
  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactName || !email) {
      setProfileError('All profile fields are required.');
      return;
    }

    setIsSavingProfile(true);
    setProfileError(null);
    setProfileSuccess(false);

    try {
      const res = await updateSettings({
        email,
        contactName,
        cardBrand: settings.cardBrand,
        cardLast4: settings.cardLast4,
        darkMode: darkMode ? 1 : 0
      });

      if (res.success) {
        setProfileSuccess(true);
        setSettings(prev => ({ ...prev, contactName, email }));
        setTimeout(() => setProfileSuccess(false), 3000);
      } else {
        setProfileError(res.error || 'Failed to update profile.');
      }
    } catch {
      setProfileError('An unexpected error occurred.');
    } finally {
      setIsSavingProfile(false);
    }
  };

  // Save Credit Card information
  const handleSaveCard = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanNumber = cardNumber.replace(/\D/g, '');
    if (cleanNumber.length < 13) {
      setCardError('Please enter a valid card number.');
      return;
    }
    if (!expiry || expiry.length < 5) {
      setCardError('Please enter card expiry date (MM/YY).');
      return;
    }
    if (!cvc || cvc.length < 3) {
      setCardError('Please enter card security code.');
      return;
    }

    setIsSavingCard(true);
    setCardError(null);
    setCardSuccess(false);

    try {
      const res = await updateSettings({
        email: settings.email,
        contactName: settings.contactName,
        cardBrand: detectedBrand,
        cardLast4: detectedLast4,
        darkMode: darkMode ? 1 : 0
      });

      if (res.success) {
        setCardSuccess(true);
        setSettings(prev => ({ ...prev, cardBrand: detectedBrand, cardLast4: detectedLast4 }));
        setCardNumber('');
        setExpiry('');
        setCvc('');
        setTimeout(() => setCardSuccess(false), 3000);
      } else {
        setCardError(res.error || 'Failed to save billing settings.');
      }
    } catch {
      setCardError('An unexpected error occurred updating billing.');
    } finally {
      setIsSavingCard(false);
    }
  };

  // Toggle Theme Switcher
  const handleToggleTheme = async (checked: boolean) => {
    setDarkMode(checked);
    try {
      await updateSettings({
        ...settings,
        darkMode: checked ? 1 : 0
      });
    } catch (e) {
      console.error('Failed to persist theme setting:', e);
    }
  };

  // Add Credit Packages
  const handlePurchaseCredits = async (amount: number) => {
    setIsAddingCredits(amount);
    setCreditsSuccess(null);

    try {
      const res = await addCredits(amount);
      if (res.success) {
        setSettings(prev => ({ ...prev, credits: prev.credits + amount }));
        setCreditsSuccess(`Successfully purchased ${amount} credits!`);
        setTimeout(() => setCreditsSuccess(null), 4000);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsAddingCredits(null);
    }
  };

  // Trigger Logout / State reset
  const handleConfirmLogout = async () => {
    setIsResetting(true);
    try {
      const res = await resetDatabase();
      if (res.success) {
        setShowLogoutModal(false);
        // Redirect to homepage
        router.push('/');
        router.refresh();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsResetting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--background)] text-[var(--foreground)] bg-radial-luxury py-10 px-4 sm:px-6 lg:px-8 transition-colors duration-200">
      <div className="mx-auto max-w-7xl space-y-8">
        
        {/* Title Banner */}
        <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-zinc-200 dark:border-white/5 pb-6 gap-4">
          <div>
            <h1 className="font-outfit text-3xl font-bold tracking-tight text-zinc-900 dark:text-white">
              Studio Settings
            </h1>
            <p className="text-zinc-500 dark:text-zinc-400 text-sm mt-1">
              Manage your credentials, credit card details, styling preferences, and metered quotas.
            </p>
          </div>
          
          <button
            onClick={() => setShowLogoutModal(true)}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-red-500/20 bg-red-500/5 hover:bg-red-500/10 px-4.5 py-2 text-xs font-bold text-red-400 active:scale-95 transition-all cursor-pointer self-start md:self-auto"
          >
            <LogOut className="h-4 w-4" />
            [LOGOUT] Reset Database
          </button>
        </div>

        {/* Settings grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Columns (Profile + Billing) */}
          <div className="lg:col-span-8 space-y-8">
            
            {/* 1. Account Details Form */}
            <form onSubmit={handleSaveProfile} className="glass-panel rounded-2xl p-6 sm:p-8 space-y-6 shadow-xl text-zinc-900 dark:text-white">
              <h3 className="font-outfit text-lg font-bold text-zinc-900 dark:text-white flex items-center gap-2">
                <User className="h-5 w-5 text-amber-500" />
                Contact Profile Credentials
              </h3>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest block">Contact Name</label>
                  <input
                    type="text"
                    required
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    className="w-full rounded-lg border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-zinc-900/60 px-3.5 py-2.5 text-sm text-zinc-900 dark:text-white focus:border-amber-500 focus:outline-none transition-colors"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest block">Contact Email</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full rounded-lg border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-zinc-900/60 px-3.5 py-2.5 text-sm text-zinc-900 dark:text-white focus:border-amber-500 focus:outline-none transition-colors"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-zinc-200 dark:border-white/5 pt-4">
                <div className="flex items-center gap-3">
                  {/* Theme Switcher Toggle */}
                  <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Aesthetic Theme</span>
                  <button
                    type="button"
                    onClick={() => handleToggleTheme(!darkMode)}
                    className="relative inline-flex h-6 w-11 items-center rounded-full bg-zinc-200 dark:bg-zinc-800 transition-colors focus:outline-none border border-zinc-300 dark:border-white/10"
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-amber-500 transition-transform ${
                        darkMode ? 'translate-x-6' : 'translate-x-1'
                      } flex items-center justify-center`}
                    >
                      {darkMode ? <Moon className="h-2.5 w-2.5 text-zinc-950" /> : <Sun className="h-2.5 w-2.5 text-zinc-950" />}
                    </span>
                  </button>
                  <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                    {darkMode ? 'Dark Theme (Luxury)' : 'Light Theme'}
                  </span>
                </div>

                <button
                  type="submit"
                  disabled={isSavingProfile}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-white/10 hover:bg-zinc-200 dark:hover:bg-zinc-800 px-5 py-2.5 text-xs font-bold text-zinc-800 dark:text-white shadow-md active:scale-95 disabled:opacity-50 transition-all cursor-pointer"
                >
                  {isSavingProfile ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Check className="h-4 w-4 text-emerald-500" />
                      Save Changes
                    </>
                  )}
                </button>
              </div>

              {profileSuccess && (
                <p className="text-xs text-emerald-400 bg-emerald-950/20 border border-emerald-500/10 rounded-lg p-3 flex items-center gap-2 font-medium">
                  <ShieldCheck className="h-4 w-4" />
                  Profile settings saved successfully.
                </p>
              )}

              {profileError && (
                <p className="text-xs text-red-400 bg-red-950/20 border border-red-500/10 rounded-lg p-3 flex items-center gap-2">
                  <AlertCircle className="h-4 w-4" />
                  {profileError}
                </p>
              )}
            </form>

            {/* 2. Billing & Credit Card Form */}
            <div className="glass-panel rounded-2xl p-6 sm:p-8 space-y-6 shadow-xl text-zinc-900 dark:text-white">
              <h3 className="font-outfit text-lg font-bold text-zinc-900 dark:text-white flex items-center gap-2">
                <CreditCard className="h-5 w-5 text-amber-500" />
                Metered Billing & Credit Card
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
                
                {/* Visual Glassmorphic Credit Card Preview (5 columns) */}
                <div className="md:col-span-5 flex justify-center">
                  <div className="relative w-64 h-40 rounded-2xl p-5 text-white flex flex-col justify-between overflow-hidden shadow-2xl border border-zinc-200 dark:border-white/15 bg-gradient-to-tr from-zinc-950/90 to-zinc-900/60 backdrop-blur-xl">
                    {/* Metallic glow accents */}
                    <div className="absolute -right-10 -top-10 w-28 h-28 rounded-full bg-amber-500/10 filter blur-xl" />
                    <div className="absolute -left-10 -bottom-10 w-28 h-28 rounded-full bg-zinc-100/5 filter blur-xl" />

                    <div className="flex justify-between items-start">
                      <div className="space-y-1">
                        <p className="text-[8px] font-bold uppercase tracking-wider text-zinc-500">Workspace Billing</p>
                        <p className="text-xs font-bold font-outfit text-white">ANTIGRAVITY</p>
                      </div>
                      <span className="font-mono text-xs font-black italic tracking-wide text-amber-500">
                        {detectedBrand.toUpperCase()}
                      </span>
                    </div>

                    <div className="space-y-2">
                      <p className="font-mono text-base tracking-widest text-zinc-300">
                        •••• •••• •••• <span className="text-white font-bold">{detectedLast4}</span>
                      </p>
                      <div className="flex justify-between items-center text-[8px] uppercase font-bold text-zinc-500">
                        <div>
                          <p className="text-[6px] text-zinc-600">Cardholder</p>
                          <p className="truncate max-w-[120px] text-zinc-300">{cardName || 'Studio Director'}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-[6px] text-zinc-600">Expires</p>
                          <p className="text-zinc-300">{expiry || '12/29'}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Form to Update Card Details (7 columns) */}
                <form onSubmit={handleSaveCard} className="md:col-span-7 space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest block">Cardholder Name</label>
                    <input
                      type="text"
                      required
                      value={cardName}
                      onChange={(e) => setCardName(e.target.value)}
                      placeholder="e.g. Studio Director"
                      className="w-full rounded-lg border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-zinc-900/60 px-3.5 py-2 text-sm text-zinc-900 dark:text-white focus:border-amber-500 focus:outline-none transition-colors"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest block">Card Number</label>
                    <input
                      type="text"
                      required
                      maxLength={19}
                      value={cardNumber}
                      onChange={(e) => {
                        // Simple credit card formatting
                        const val = e.target.value.replace(/\D/g, '');
                        const parts = [];
                        for (let i = 0; i < val.length; i += 4) {
                          parts.push(val.substring(i, i + 4));
                        }
                        setCardNumber(parts.join(' '));
                      }}
                      placeholder="4000 1234 5678 9010"
                      className="w-full rounded-lg border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-zinc-900/60 px-3.5 py-2 text-sm text-zinc-900 dark:text-white focus:border-amber-500 focus:outline-none transition-colors font-mono"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest block">Expiry Date</label>
                      <input
                        type="text"
                        required
                        maxLength={5}
                        value={expiry}
                        onChange={(e) => {
                          const val = e.target.value.replace(/\D/g, '');
                          if (val.length > 2) {
                            setExpiry(val.substring(0, 2) + '/' + val.substring(2, 4));
                          } else {
                            setExpiry(val);
                          }
                        }}
                        placeholder="MM/YY"
                        className="w-full rounded-lg border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-zinc-900/60 px-3.5 py-2 text-sm text-zinc-900 dark:text-white focus:border-amber-500 focus:outline-none transition-colors font-mono"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest block">CVC / CVV</label>
                      <input
                        type="password"
                        required
                        maxLength={4}
                        value={cvc}
                        onChange={(e) => setCvc(e.target.value.replace(/\D/g, ''))}
                        placeholder="•••"
                        className="w-full rounded-lg border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-zinc-900/60 px-3.5 py-2 text-sm text-zinc-900 dark:text-white focus:border-amber-500 focus:outline-none transition-colors font-mono"
                      />
                    </div>
                  </div>

                  <div className="pt-2 flex justify-end">
                    <button
                      type="submit"
                      disabled={isSavingCard || !cardNumber || !expiry || !cvc}
                      className="inline-flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 px-5 py-2.5 text-xs font-bold text-white shadow-md active:scale-95 disabled:opacity-50 transition-all cursor-pointer"
                    >
                      {isSavingCard ? (
                        <>
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          Verifying Card...
                        </>
                      ) : (
                        <>
                          <CreditCard className="h-4 w-4" />
                          Update Payment Details
                        </>
                      )}
                    </button>
                  </div>

                  {cardSuccess && (
                    <p className="text-xs text-emerald-400 bg-emerald-950/20 border border-emerald-500/10 rounded-lg p-3 flex items-center gap-2 font-medium">
                      <ShieldCheck className="h-4 w-4" />
                      Card updated successfully. Simulated payment method is set.
                    </p>
                  )}

                  {cardError && (
                    <p className="text-xs text-red-400 bg-red-950/20 border border-red-500/10 rounded-lg p-3 flex items-center gap-2">
                      <AlertCircle className="h-4 w-4" />
                      {cardError}
                    </p>
                  )}
                </form>

              </div>
            </div>

          </div>

          {/* Right Columns (Credits purchasing dashboard) */}
          <div className="lg:col-span-4 space-y-6">
            
            {/* Credits Info */}
            <div className="glass-panel rounded-2xl p-6 shadow-xl border border-zinc-200 dark:border-white/10 space-y-4 text-zinc-900 dark:text-white">
              <h3 className="font-outfit text-base font-bold text-zinc-900 dark:text-white tracking-tight flex items-center gap-2">
                <Coins className="h-4.5 w-4.5 text-amber-500" />
                Remaining Credit Tokens
              </h3>
              
              <div className="bg-zinc-100 dark:bg-zinc-950 border border-zinc-200 dark:border-white/5 rounded-xl p-5 text-center space-y-1 relative overflow-hidden">
                {/* 3D coin background effect */}
                <div className="absolute -right-5 -bottom-5 text-amber-500/5 rotate-12 transform scale-150 pointer-events-none">
                  <Coins className="h-24 w-24" />
                </div>

                <p className="text-3xl font-black font-outfit text-zinc-900 dark:text-white tracking-tight">
                  {settings.credits}
                </p>
                <p className="text-[10px] uppercase font-bold text-amber-500 tracking-widest">
                  Active Credits Available
                </p>
                <p className="text-[10px] text-zinc-500 dark:text-zinc-400 mt-2 font-medium leading-normal">
                  Each rendering action (initial upload, steering comment iteration) consumes 10 credits.
                </p>
              </div>
            </div>

            {/* Credit packages */}
            <div className="glass-panel rounded-2xl p-6 shadow-xl border border-zinc-200 dark:border-white/10 space-y-4 text-zinc-900 dark:text-white">
              <div className="space-y-1 border-b border-zinc-200 dark:border-white/5 pb-2">
                <h3 className="font-outfit text-base font-bold text-zinc-900 dark:text-white tracking-tight flex items-center gap-1.5">
                  <Sparkles className="h-4.5 w-4.5 text-amber-500" />
                  Buy Credit Packages
                </h3>
                <p className="text-zinc-500 dark:text-zinc-400 text-[9px] uppercase tracking-wider font-bold">Metered Instant Recharge</p>
              </div>

              {creditsSuccess && (
                <p className="text-[10px] text-emerald-400 bg-emerald-950/20 border border-emerald-500/10 rounded-lg p-2 flex items-center gap-1.5 font-semibold">
                  <Check className="h-3.5 w-3.5" />
                  {creditsSuccess}
                </p>
              )}

              <div className="space-y-3">
                {/* Package 1 */}
                <div className="flex items-center justify-between p-3 rounded-lg border border-zinc-200 dark:border-white/5 bg-zinc-50/50 dark:bg-zinc-900/30 hover:border-amber-500/20 transition-all">
                  <div>
                    <p className="text-xs font-bold text-zinc-900 dark:text-white">Starter Refill</p>
                    <p className="text-[10px] text-zinc-500 dark:text-zinc-400 font-medium">+50 Credits (~5 loops)</p>
                  </div>
                  <button
                    onClick={() => handlePurchaseCredits(50)}
                    disabled={isAddingCredits !== null}
                    className="rounded bg-amber-500/10 border border-amber-500/20 hover:bg-amber-500 text-amber-500 hover:text-zinc-950 px-3 py-1.5 text-xs font-bold transition-all active:scale-95 disabled:opacity-50 cursor-pointer"
                  >
                    {isAddingCredits === 50 ? <Loader2 className="h-3 w-3 animate-spin" /> : '$5.00'}
                  </button>
                </div>

                {/* Package 2 */}
                <div className="flex items-center justify-between p-3 rounded-lg border border-amber-500/20 dark:border-amber-500/10 bg-amber-500/[0.02] dark:bg-amber-500/[0.01] hover:border-amber-500/30 transition-all relative overflow-hidden">
                  <div className="absolute top-0 right-0 bg-amber-500 text-zinc-950 text-[7px] font-bold px-1.5 py-0.5 rounded-bl uppercase tracking-widest">
                    Best Value
                  </div>
                  <div>
                    <p className="text-xs font-bold text-zinc-900 dark:text-white">Studio Pro Pack</p>
                    <p className="text-[10px] text-zinc-500 dark:text-zinc-400 font-medium">+200 Credits (~20 loops)</p>
                  </div>
                  <button
                    onClick={() => handlePurchaseCredits(200)}
                    disabled={isAddingCredits !== null}
                    className="rounded bg-amber-500 hover:bg-amber-400 text-zinc-950 px-3 py-1.5 text-xs font-bold transition-all active:scale-95 disabled:opacity-50 cursor-pointer shadow"
                  >
                    {isAddingCredits === 200 ? <Loader2 className="h-3 w-3 animate-spin" /> : '$15.00'}
                  </button>
                </div>

                {/* Package 3 */}
                <div className="flex items-center justify-between p-3 rounded-lg border border-zinc-200 dark:border-white/5 bg-zinc-50/50 dark:bg-zinc-900/30 hover:border-amber-500/20 transition-all">
                  <div>
                    <p className="text-xs font-bold text-zinc-900 dark:text-white">Enterprise Reel</p>
                    <p className="text-[10px] text-zinc-500 dark:text-zinc-400 font-medium">+1000 Credits (~100 loops)</p>
                  </div>
                  <button
                    onClick={() => handlePurchaseCredits(1000)}
                    disabled={isAddingCredits !== null}
                    className="rounded bg-amber-500/10 border border-amber-500/20 hover:bg-amber-500 text-amber-500 hover:text-zinc-950 px-3 py-1.5 text-xs font-bold transition-all active:scale-95 disabled:opacity-50 cursor-pointer"
                  >
                    {isAddingCredits === 1000 ? <Loader2 className="h-3 w-3 animate-spin" /> : '$50.00'}
                  </button>
                </div>
            </div>
          </div>
        </div>
      </div>

      {/* Logout / Reset Database Confirmation Modal */}
      {showLogoutModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-sm rounded-xl border border-zinc-200 dark:border-white/10 bg-white dark:bg-zinc-950 p-6 shadow-2xl space-y-4 animate-scale-in text-center text-zinc-900 dark:text-white">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-500/20 text-red-400 border border-red-500/30">
              <LogOut className="h-6 w-6 animate-pulse" />
            </div>
            <div className="space-y-1.5">
              <h4 className="font-outfit text-base font-bold text-zinc-900 dark:text-white">Simulate Logout & Reset State</h4>
              <p className="text-zinc-500 dark:text-zinc-400 text-xs leading-relaxed">
                Since logins are disabled to keep app configuration simplified, logging out will reset the SQLite database back to its seed settings (clearing custom projects, uploads, comments, and waitlists) and return you to the marketing page.
              </p>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                type="button"
                disabled={isResetting}
                onClick={() => setShowLogoutModal(false)}
                className="flex-1 rounded-lg border border-zinc-200 dark:border-white/5 bg-zinc-50 dark:bg-zinc-900/60 px-4 py-2 text-xs font-semibold text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isResetting}
                onClick={handleConfirmLogout}
                className="flex-1 rounded-lg bg-red-600 hover:bg-red-500 px-4 py-2 text-xs font-bold text-white shadow-md active:scale-95 transition-all cursor-pointer flex items-center justify-center gap-1.5"
              >
                {isResetting ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    Resetting...
                  </>
                ) : (
                  'Confirm Reset'
                )}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  </div>
  );
}
