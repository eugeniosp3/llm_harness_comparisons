import { CREDITS_PER_RENDER } from "@/lib/constants";

export function CreditsBadge({ balance }: { balance: number }) {
  return (
    <div
      className="flex items-center gap-2 rounded-full border border-[#e08a2e]/30 bg-[#e08a2e]/10 px-3 py-1.5 text-xs"
      title={`${CREDITS_PER_RENDER} credits per render`}
    >
      <span className="inline-block h-2 w-2 rounded-full bg-[#e08a2e]" />
      <span className="font-medium text-[#e08a2e]">{balance}</span>
      <span className="text-zinc-400">credits</span>
    </div>
  );
}
