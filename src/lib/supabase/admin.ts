import { createClient } from "@supabase/supabase-js";

import { getServerSupabaseEnv } from "@/lib/env.server";

export function getSupabaseAdminClient() {
  const env = getServerSupabaseEnv();

  if (!env) {
    return null;
  }

  return createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
      detectSessionInUrl: false,
    },
  });
}
