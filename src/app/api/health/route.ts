import { buildHealthPayload } from "@/domain/health/health-payload";
import { getPublicSupabaseEnv } from "@/lib/env";
import { logger } from "@/lib/logger";
import { getSupabasePublicClient } from "@/lib/supabase/public";

export const dynamic = "force-dynamic";

export async function GET() {
  const env = getPublicSupabaseEnv();
  const supabase = getSupabasePublicClient();
  let databaseStatus: "reachable" | "unreachable" | "not_configured" = "not_configured";

  if (supabase) {
    const { error } = await supabase.from("public_projects").select("id").limit(1);

    databaseStatus = error ? "unreachable" : "reachable";
  }

  const payload = buildHealthPayload({
    environmentConfigured: Boolean(env),
    databaseStatus,
  });

  if (payload.status === "degraded") {
    logger.warn("health_check_degraded", { databaseStatus });
  }

  return new Response(JSON.stringify(payload), {
    status: payload.status === "ok" ? 200 : 503,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}
