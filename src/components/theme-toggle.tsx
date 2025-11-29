"use client";

import { useTheme } from "next-themes";
import { useSyncExternalStore } from "react";

const emptySubscribe = () => () => {};

export function ThemeToggle() {
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const { resolvedTheme, setTheme } = useTheme();

  const isDark = resolvedTheme === "dark";

  const handleClick = () => {
    setTheme(isDark ? "light" : "dark");
  };

  // Prevent hydration mismatch by rendering placeholder until mounted
  if (!mounted) {
    return (
      <button
        type="button"
        className="rounded-lg p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors focus:outline-none focus:ring-2 focus:ring-zinc-400 dark:focus:ring-zinc-600"
        aria-label="Toggle theme"
      >
        <span className="inline-flex h-5 w-5 items-center justify-center text-zinc-600 dark:text-zinc-400 text-xs font-semibold">
          ⚙
        </span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      className="rounded-lg p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors focus:outline-none focus:ring-2 focus:ring-zinc-400 dark:focus:ring-zinc-600"
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
    >
      <span className="inline-flex h-5 w-5 items-center justify-center text-zinc-600 dark:text-zinc-400 text-xs font-semibold">
        {isDark ? "☀" : "🌙"}
      </span>
    </button>
  );
}
