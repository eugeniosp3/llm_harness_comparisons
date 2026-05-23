import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

export function GlassPanel({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "glass texture-weave rounded-3xl p-6 shadow-[0_20px_80px_rgba(0,0,0,0.35)]",
        className,
      )}
    >
      {children}
    </div>
  );
}
