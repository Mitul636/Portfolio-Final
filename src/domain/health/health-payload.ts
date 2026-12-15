export interface HealthCheckResult {
  status: "ok" | "degraded";
  checks: {
    environment: "configured" | "missing";
    database: "reachable" | "unreachable" | "not_configured";
  };
  timestamp: string;
}

export function buildHealthPayload(options: {
  environmentConfigured: boolean;
  databaseStatus: HealthCheckResult["checks"]["database"];
  timestamp?: string;
}): HealthCheckResult {
  return {
    status: options.environmentConfigured && options.databaseStatus !== "unreachable" ? "ok" : "degraded",
    checks: {
      environment: options.environmentConfigured ? "configured" : "missing",
      database: options.databaseStatus,
    },
    timestamp: options.timestamp ?? new Date().toISOString(),
  };
}
