"use client";

import { useEffect, useSyncExternalStore } from "react";

import { themeCookieName, type Theme } from "@/domain/theme/strings";

const changeEvent = "portfolio-theme-change";

function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(changeEvent, callback);

  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(changeEvent, callback);
  };
}

function readThemeCookie(): Theme | null {
  const match = document.cookie.match(
    new RegExp(`(?:^|;\\s*)${themeCookieName}=(light|dark)(?:;|$)`),
  );

  return match ? (match[1] as Theme) : null;
}

function getSnapshot(): Theme {
  try {
    const stored = readThemeCookie();

    if (stored) {
      return stored;
    }

    return window.localStorage.getItem(themeCookieName) === "light" ? "light" : "dark";
  } catch {
    return "dark";
  }
}

function writeThemeCookie(theme: Theme) {
  const secure = window.location.protocol === "https:" ? "; secure" : "";
  document.cookie = `${themeCookieName}=${theme}; path=/; max-age=31536000; samesite=lax${secure}`;
}

export function ThemeToggle({ initialTheme }: { initialTheme: Theme }) {
  const theme = useSyncExternalStore(subscribe, getSnapshot, () => initialTheme);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  const toggle = () => {
    const next: Theme = theme === "dark" ? "light" : "dark";

    try {
      window.localStorage.setItem(themeCookieName, next);
      writeThemeCookie(next);
    } catch {
      return;
    }

    window.dispatchEvent(new Event(changeEvent));
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}
      aria-pressed={theme === "light"}
      className="inline-flex min-h-10 items-center gap-2 rounded-full border border-line px-4 font-mono text-[0.62rem] uppercase tracking-[0.14em] text-muted transition-colors hover:border-accent hover:text-accent"
    >
      <span aria-hidden="true" className="h-2 w-2 rounded-full bg-accent" />
      {theme === "dark" ? "Dark" : "Light"}
    </button>
  );
}
