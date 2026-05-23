"use client";
import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";

export function ThemeToggle({ className = "" }: { className?: string }) {
  const [theme, setTheme] = useState<"dark" | "light">("dark");

  useEffect(() => {
    const t = (localStorage.getItem("reel.theme") as "dark" | "light") || "dark";
    setTheme(t);
  }, []);

  function toggle() {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    const c = document.documentElement.classList;
    c.remove("dark"); c.remove("light");
    c.add(next);
    localStorage.setItem("reel.theme", next);
    // Best-effort persist server-side as well; ignore failures (no auth).
    fetch("/api/me", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ theme: next }),
    }).catch(() => {});
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
      className={`btn btn-ghost ring-ember ${className}`}
    >
      {theme === "dark" ? <Sun size={15} /> : <Moon size={15} />}
      <span className="text-[12px] opacity-80">
        {theme === "dark" ? "Light" : "Dark"}
      </span>
    </button>
  );
}
