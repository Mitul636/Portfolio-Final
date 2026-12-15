"use client";

import { useEffect } from "react";

export default function AdminError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("admin_route_error", { digest: error.digest });
  }, [error]);

  return (
    <div className="rounded-2xl border border-red-400/30 bg-red-400/5 p-6">
      <p className="font-mono text-[0.62rem] uppercase tracking-[0.18em] text-red-300">Admin error</p>
      <h1 className="mt-3 font-display text-3xl tracking-[-0.03em]">This admin view could not be loaded.</h1>
      <p className="mt-3 text-sm leading-6 text-muted">
        The change was not applied. Retry the request, and check the server logs if the problem continues.
      </p>
      <button
        type="button"
        onClick={reset}
        className="mt-6 inline-flex min-h-11 items-center rounded-full bg-accent px-5 text-sm font-semibold text-background transition-colors hover:opacity-90"
      >
        Try again
      </button>
    </div>
  );
}
