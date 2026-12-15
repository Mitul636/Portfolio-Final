import { SectionHeading } from "@/components/public/section-heading";
import type { ExperienceSummary } from "@/domain/content/types";

export function ExperiencePreview({ experience }: { experience: ExperienceSummary[] }) {
  return (
    <section className="border-y border-line bg-surface">
      <div className="mx-auto max-w-[1440px] px-5 py-24 sm:px-8 sm:py-32 lg:px-12 lg:py-40">
        <SectionHeading
          index="04"
          eyebrow="Experience"
          title="Building services, systems, and confidence."
          description="Work and affiliations remain separate so every relationship is represented with the exact role wording that was provided."
        />

        <div className="mt-16 grid gap-12 lg:mt-20 lg:grid-cols-2 lg:gap-20">
          {(["work", "affiliation"] as const).map((kind) => {
            const entries = experience.filter((item) => item.kind === kind);

            return (
              <div key={kind}>
                <p className="font-mono text-[0.65rem] uppercase tracking-[0.18em] text-muted">
                  {kind === "work" ? "Work & business roles" : "Organizations & affiliations"}
                </p>
                <div className="mt-6 border-t border-line">
                  {entries.map((entry) => (
                    <article key={entry.id} className="border-b border-line py-6">
                      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between sm:gap-6">
                        <div>
                          <h3 className="font-display text-2xl tracking-[-0.03em]">{entry.organization}</h3>
                          <p className="mt-1 text-sm text-accent">{entry.role}</p>
                        </div>
                        {entry.dateLabel ? (
                          <p className="shrink-0 font-mono text-[0.62rem] uppercase tracking-[0.12em] text-muted">
                            {entry.dateLabel}
                          </p>
                        ) : null}
                      </div>
                      {entry.description ? (
                        <p className="mt-4 max-w-xl text-sm leading-6 text-muted">{entry.description}</p>
                      ) : null}
                    </article>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
