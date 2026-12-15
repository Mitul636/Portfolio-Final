import { createBrowserClient } from "@supabase/ssr";

import { getPublicSupabaseEnv } from "@/lib/env";

export function getSupabaseBrowserClient() {
  const env = getPublicSupabaseEnv();

  if (!env) {
    throw new Error("Supabase browser configuration is missing");
  }

  return createBrowserClient(env.NEXT_PUBLIC_SUPABASE_URL, env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
}
