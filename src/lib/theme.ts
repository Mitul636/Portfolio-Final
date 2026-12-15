import "server-only";

import { cookies } from "next/headers";

import { isTheme, themeCookieName, type Theme } from "@/domain/theme/strings";

export async function getTheme(): Promise<Theme> {
  const store = await cookies();
  const value = store.get(themeCookieName)?.value;

  return isTheme(value) ? value : "dark";
}
