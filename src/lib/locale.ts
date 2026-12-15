import "server-only";

import { cookies } from "next/headers";

import { isLocale, localeCookieName, type Locale } from "@/domain/i18n/strings";

export async function getLocale(): Promise<Locale> {
  const store = await cookies();
  const value = store.get(localeCookieName)?.value;

  return isLocale(value) ? value : "en";
}
