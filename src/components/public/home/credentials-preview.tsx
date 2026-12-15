import { SectionHeading } from "@/components/public/section-heading";
import type { CertificationSummary } from "@/domain/content/types";

export function CredentialsPreview({
  certifications,
}: {
  certifications: CertificationSummary[];
}) {
  return (
    <section className="mx-auto max-w-[1440px] px-5 py-24 sm:px-8 sm:py-32 lg:px-12 lg:py-40">
      <SectionHeading
        index="05"
        eyebrow="Credentials"
        title="Learning that leaves a record."
        description="Completed courses and certificates are presented with their original titles, issuers, dates, and credential identifiers."
      />

      <div className="mt-16 grid gap-5 md:grid-cols-3 lg:mt-20">
        {certifications.map((certification, index) => (
          <article
            key={certification.id}
            className="group flex min-h-80 flex-col rounded-[1.5rem] border border-line bg-surface p-6 transition-colors hover:border-accent/60 sm:p-7"
          >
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
              <h3 className="mt-3 font-display text-2xl leading-tight tracking-[-0.03em]">
                {certification.title}
              </h3>
              {certification.credentialId ? (
                <p className="mt-5 font-mono text-[0.62rem] uppercase tracking-[0.12em] text-muted">
                  Credential {certification.credentialId}
                </p>
              ) : null}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
