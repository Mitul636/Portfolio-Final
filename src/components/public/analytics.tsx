"use client";

import Script from "next/script";

export function Analytics() {
  const source = process.env.NEXT_PUBLIC_ANALYTICS_SRC;
  const domain = process.env.NEXT_PUBLIC_ANALYTICS_DOMAIN;

  if (!source || !domain) {
    return null;
  }

  return (
    <Script
      src={source}
      data-domain={domain}
      strategy="afterInteractive"
      defer
      {...({ "data-do-not-track": "true" } as Record<string, string>)}
    />
  );
}
