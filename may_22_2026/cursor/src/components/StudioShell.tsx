"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

export function StudioShell({
  children,
  projectId,
  projectTitle,
  imageId,
  imageTitle,
}: {
  children: React.ReactNode;
  projectId?: string;
  projectTitle?: string;
  imageId?: string;
  imageTitle?: string;
}) {
  const pathname = usePathname();

  const items = [
    { href: "/studio", label: "All Projects", active: pathname === "/studio" },
    ...(projectId
      ? [
          {
            href: `/studio/${projectId}`,
            label: projectTitle ?? "Project",
            active: pathname === `/studio/${projectId}`,
          },
        ]
      : []),
    ...(projectId && imageId
      ? [
          {
            href: `/studio/${projectId}/${imageId}`,
            label: imageTitle ?? "Editor",
            active: pathname === `/studio/${projectId}/${imageId}`,
          },
        ]
      : []),
  ];

  return (
    <div className="mx-auto max-w-7xl px-5 py-6">
      <nav className="mb-6 flex gap-2 overflow-x-auto pb-1 lg:hidden">
        {items.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "shrink-0 rounded-full border px-3 py-1.5 text-xs transition",
              item.active
                ? "border-[#e08a2e]/50 bg-[#e08a2e]/10 text-[#e08a2e]"
                : "border-white/10 text-zinc-400",
            )}
          >
            {item.label}
          </Link>
        ))}
      </nav>

      <div className="flex gap-6">
        <aside className="hidden w-56 shrink-0 lg:block">
          <p className="text-xs uppercase tracking-[0.18em] text-[#e08a2e]">
            Studio
          </p>
          <nav className="mt-4 space-y-1">
            {items.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "block rounded-xl px-3 py-2 text-sm transition",
                  item.active
                    ? "bg-white/10 text-white"
                    : "text-zinc-400 hover:text-white",
                )}
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </aside>
        <div className="min-w-0 flex-1">{children}</div>
      </div>
    </div>
  );
}
