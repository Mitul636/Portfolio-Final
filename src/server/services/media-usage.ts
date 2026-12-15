import "server-only";

import { getSupabaseAdminClient } from "@/lib/supabase/admin";

export async function isMediaReferenced(mediaId: string) {
  const supabase = getSupabaseAdminClient();

  if (!supabase) {
    return true;
  }

  const usageChecks = await Promise.all([
    supabase.from("profiles").select("id", { count: "exact", head: true }).eq("avatar_media_id", mediaId),
    supabase.from("project_media").select("id", { count: "exact", head: true }).eq("media_id", mediaId),
    supabase.from("certifications").select("id", { count: "exact", head: true }).eq("media_id", mediaId),
    supabase.from("achievements").select("id", { count: "exact", head: true }).eq("media_id", mediaId),
    supabase.from("resumes").select("id", { count: "exact", head: true }).eq("media_id", mediaId),
  ]);

  return usageChecks.some((result) => (result.count ?? 0) > 0);
}
