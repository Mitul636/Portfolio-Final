import { SectionHeading } from "@/components/public/section-heading";
import type { FocusArea } from "@/domain/content/types";

export function FocusAreas({ focusAreas }: { focusAreas: FocusArea[] }) {
  return (
    <section className="border-y border-line bg-surface">
      <div className="mx-auto max-w-[1440px] px-5 py-24 sm:px-8 sm:py-32 lg:px-12 lg:py-40">
        <SectionHeading
          index="02"
          eyebrow="What I work on"
          title="Learning in public, building with purpose."
          description="These are areas of active interest and practice. Specific tools and proficiency levels will appear here as they are verified."
        />

        <div className="mt-16 border-t border-line lg:mt-20">
          {focusAreas.map((area) => (
            <article
              key={area.id}
              className="group grid gap-5 border-b border-line py-8 sm:grid-cols-[5rem_1fr_auto] sm:items-start sm:gap-8 sm:py-10"
            >
              <p className="font-mono text-[0.65rem] tracking-[0.16em] text-accent">{area.index}</p>
              <div>
                <h3 className="font-display text-3xl tracking-[-0.035em] transition-transform duration-300 group-hover:translate-x-2 sm:text-4xl lg:text-5xl">
                  {area.title}
                </h3>
                <p className="mt-4 max-w-2xl leading-7 text-muted">{area.description}</p>
              </div>
              <ul className="flex flex-wrap gap-2 sm:max-w-60 sm:justify-end">
                {area.details.map((detail) => (
                  <li
                    key={detail}
                    className="rounded-full border border-line px-3 py-1.5 font-mono text-[0.62rem] uppercase tracking-[0.12em] text-muted"
                  >
                    {detail}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
