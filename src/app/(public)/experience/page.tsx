import type { Metadata } from "next";

import { buildPageMetadata } from "@/lib/seo";
import { getPublicHomeContent } from "@/server/repositories/public-content";

export const metadata: Metadata = buildPageMetadata({
  title: "Experience",
  description: "Mitul's work experience, business roles, and organization affiliations.",
  path: "/experience",
});

export default async function ExperiencePage() {
  const { experience } = await getPublicHomeContent();
  const work = experience.filter((item) => item.kind === "work");
  const affiliations = experience.filter((item) => item.kind === "affiliation");

  return (
    <div className="mx-auto max-w-[1440px] px-5 py-20 sm:px-8 sm:py-28 lg:px-12 lg:py-36">
      <p className="font-mono text-[0.68rem] uppercase tracking-[0.18em] text-accent">01 / Experience</p>
      <h1 className="mt-7 max-w-5xl font-display text-6xl leading-[0.9] tracking-[-0.055em] sm:text-8xl lg:text-[8rem]">
        Experience and affiliations.
      </h1>

      <div className="mt-20 grid gap-16 lg:grid-cols-2 lg:gap-24">
        {[
          ["Work & business roles", work],
          ["Organizations & affiliations", affiliations],
        ].map(([title, entries]) => (
          <section key={title as string}>
            <h2 className="border-b border-line pb-5 font-display text-3xl tracking-[-0.035em]">
              {title as string}
            </h2>
            <div className="divide-y divide-line">
              {(entries as typeof experience).map((entry) => (
                <article key={entry.id} className="py-8">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-6">
                    <div>
                      <h3 className="font-display text-2xl tracking-[-0.03em]">{entry.organization}</h3>
                      <p className="mt-1 text-sm text-accent">{entry.role}</p>
                    </div>
                    {entry.dateLabel ? (
                      <p className="font-mono text-[0.62rem] uppercase tracking-[0.12em] text-muted">
                        {entry.dateLabel}
                      </p>
                    ) : null}
                  </div>
                  {entry.description ? (
                    <p className="mt-5 max-w-xl leading-7 text-muted">{entry.description}</p>
                  ) : null}
                </article>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
