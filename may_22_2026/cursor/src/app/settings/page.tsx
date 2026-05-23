import { getSettings } from "@/lib/data";
import { SettingsFormClient } from "@/components/SettingsFormClient";

export default function SettingsPage() {
  const settings = getSettings();

  return (
    <main className="mx-auto max-w-3xl px-5 py-10">
      <p className="text-xs uppercase tracking-[0.18em] text-[#e08a2e]">
        Settings
      </p>
      <h1 className="mt-2 text-4xl font-semibold tracking-tight">Account</h1>
      <p className="mt-2 text-sm text-zinc-400">
        Demo profile — navigation stays open without login per spec.
      </p>
      <SettingsFormClient initialSettings={settings} />
    </main>
  );
}
