import type { Locale } from "@/domain/i18n/strings";

export function pickLocalized<T>(english: T | undefined | null, bangla: T | undefined | null, locale: Locale) {
  if (locale === "bn" && bangla !== undefined && bangla !== null && String(bangla).trim() !== "") {
    return bangla;
  }

  return english ?? undefined;
}
