"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Film, FolderOpen, Settings } from "lucide-react";
import { motion } from "framer-motion";

const nav = [
  { href: "/studio/projects", label: "Projects", icon: FolderOpen },
  { href: "/studio/settings", label: "Settings", icon: Settings },
];

export default function StudioLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="flex flex-col h-screen">
      {/* Top nav */}
      <header className="flex items-center justify-between px-6 py-3 border-b border-border bg-void/80 backdrop-blur-md z-50">
        <Link href="/" className="flex items-center gap-2 group">
          <Film size={20} className="text-cyan" />
          <span className="font-semibold tracking-tight text-sm group-hover:text-cyan transition-colors">KIMI26</span>
        </Link>
        <nav className="flex items-center gap-1">
          {nav.map((item) => {
            const active = pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  active ? "bg-elevated text-text-primary" : "text-text-secondary hover:text-text-primary hover:bg-elevated/50"
                }`}
              >
                <item.icon size={16} />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </header>

      {/* Content area */}
      <main className="flex-1 overflow-y-auto bg-void">
        <motion.div
          key={pathname}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="min-h-full"
        >
          {children}
        </motion.div>
      </main>
    </div>
  );
}
