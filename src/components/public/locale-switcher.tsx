"use client";

import { useRouter } from "next/navigation";

import { localeCookieName, type Locale } from "@/domain/i18n/strings";

export function LocaleSwitcher({ locale }: { locale: Locale }) {
  const router = useRouter();
  const next: Locale = locale === "en" ? "bn" : "en";

  const toggle = () => {
    document.cookie = `${localeCookieName}=${next}; path=/; max-age=31536000; samesite=lax`;
    router.refresh();
  };

  return (
    <button
      type="button"
      onClick={toggle}
      lang={next}
      aria-label={next === "bn" ? "Switch to Bangla" : "Switch to English"}
      className="inline-flex min-h-10 items-center gap-2 rounded-full border border-line px-4 font-mono text-[0.62rem] uppercase tracking-[0.14em] text-muted transition-colors hover:border-accent hover:text-accent"
    >
      {next === "bn" ? "বাংলা" : "EN"}
    </button>
  );
}
