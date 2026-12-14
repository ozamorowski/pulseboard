"use client";

import { useSyncExternalStore } from "react";

export type Theme = "light" | "dark";
const KEY = "theme";

/** Runs before paint so there is no light flash for dark-mode users. */
export const themeScript = `(function(){try{var t=localStorage.getItem("${KEY}");var d=t?t==="dark":matchMedia("(prefers-color-scheme: dark)").matches;document.documentElement.classList.toggle("dark",d)}catch(e){}})()`;

function subscribe(cb: () => void) {
  const obs = new MutationObserver(cb);
  obs.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  return () => obs.disconnect();
}

const getTheme = (): Theme =>
  document.documentElement.classList.contains("dark") ? "dark" : "light";

export function ThemeToggle() {
  const theme = useSyncExternalStore(subscribe, getTheme, () => null);
  const next: Theme = theme === "dark" ? "light" : "dark";

  return (
    <button
      type="button"
      onClick={() => {
        document.documentElement.classList.toggle("dark", next === "dark");
        localStorage.setItem(KEY, next);
      }}
      aria-label={theme ? `Switch to ${next} mode` : "Toggle theme"}
      className="rounded-md border border-zinc-300 px-2.5 py-1.5 text-sm dark:border-zinc-700"
    >
      {theme === "dark" ? "☀" : "☾"}
    </button>
  );
}
