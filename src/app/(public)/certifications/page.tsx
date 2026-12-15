import type { Metadata } from "next";

import { buildPageMetadata } from "@/lib/seo";
import { getPublicHomeContent } from "@/server/repositories/public-content";

export const metadata: Metadata = buildPageMetadata({
  title: "Certifications",
  description: "Verified courses and certificates completed by Mitul.",
  path: "/certifications",
});

export default async function CertificationsPage() {
  const { certifications } = await getPublicHomeContent();

  return (
    <div className="mx-auto max-w-[1440px] px-5 py-20 sm:px-8 sm:py-28 lg:px-12 lg:py-36">
      <p className="font-mono text-[0.68rem] uppercase tracking-[0.18em] text-accent">01 / Certifications</p>
      <h1 className="mt-7 max-w-5xl font-display text-6xl leading-[0.9] tracking-[-0.055em] sm:text-8xl lg:text-[8rem]">
        Courses, certificates, and continuing learning.
      </h1>
      <p className="mt-8 max-w-2xl text-lg leading-8 text-muted">
        Course credentials are described using their original wording. Expiry dates and verification links appear only when confirmed.
      </p>

      <div className="mt-16 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {certifications.map((certification, index) => (
          <article key={certification.id} className="flex min-h-72 flex-col rounded-[1.5rem] border border-line bg-surface p-6 sm:p-7">
            <div className="flex items-start justify-between gap-4">
              <span className="grid h-11 w-11 place-items-center rounded-full border border-line font-mono text-xs text-accent">
                {String(index + 1).padStart(2, "0")}
              </span>
              <span className="font-mono text-[0.6rem] uppercase tracking-[0.14em] text-muted">
                {certification.issuedLabel}
              </span>
            </div>
            <div className="mt-auto pt-12">
              <p className="text-xs text-accent">{certification.issuer}</p>
              <h2 className="mt-3 font-display text-2xl leading-tight tracking-[-0.03em]">
                {certification.title}
              </h2>
              {certification.credentialId ? (
                <p className="mt-5 font-mono text-[0.62rem] uppercase tracking-[0.12em] text-muted">
                  Credential {certification.credentialId}
                </p>
              ) : null}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
