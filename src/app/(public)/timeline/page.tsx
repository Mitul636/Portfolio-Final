import type { Metadata } from "next";
import Link from "next/link";

import { getUiStrings } from "@/domain/i18n/strings";
import { getLocale } from "@/lib/locale";
import { buildPageMetadata } from "@/lib/seo";
import { getPublicTimeline } from "@/server/repositories/public-content";

export const metadata: Metadata = buildPageMetadata({
  title: "Timeline",
  description: "A timeline of project updates and things learned along the way.",
  path: "/timeline",
});

export default async function TimelinePage() {
  const locale = await getLocale();
  const strings = getUiStrings(locale);
  const entries = await getPublicTimeline();

  return (
    <div className="mx-auto max-w-[1440px] px-5 py-20 sm:px-8 sm:py-28 lg:px-12 lg:py-36">
      <p className="font-mono text-[0.68rem] uppercase tracking-[0.18em] text-accent">01 / Timeline</p>
      <h1 className="mt-7 max-w-5xl font-display text-6xl leading-[0.9] tracking-[-0.055em] sm:text-8xl lg:text-[8rem]">
        {strings.labels.learningTimeline}
      </h1>
      <p className="mt-8 max-w-2xl text-lg leading-8 text-muted">
        Published project updates and the lessons recorded while building them.
      </p>

      {entries.length > 0 ? (
        <ol className="mt-16 border-t border-line">
          {entries.map((entry) => (
            <li key={entry.id} className="grid gap-4 border-b border-line py-8 md:grid-cols-[12rem_1fr] md:gap-8">
              <div>
                <p className="font-mono text-[0.62rem] uppercase tracking-[0.16em] text-accent">
                  {entry.kind === "learning" ? "Learning" : "Update"}
                </p>
                {entry.occurredOn ? (
                  <p className="mt-2 font-mono text-[0.62rem] uppercase tracking-[0.16em] text-muted">
                    {entry.occurredOn}
                  </p>
                ) : null}
              </div>
              <div>
                <h2 className="font-display text-2xl tracking-[-0.03em] sm:text-3xl">{entry.title}</h2>
                {entry.body ? <p className="mt-3 max-w-2xl leading-7 text-muted">{entry.body}</p> : null}
                <Link
                  href={`/work/${entry.projectSlug}`}
                  className="mt-4 inline-block font-mono text-[0.62rem] uppercase tracking-[0.16em] text-accent underline underline-offset-4"
                >
                  {entry.projectTitle}
                </Link>
              </div>
            </li>
          ))}
        </ol>
      ) : (
        <p className="mt-16 border border-dashed border-line px-6 py-16 text-center text-muted">
          No timeline entries have been published yet.
        </p>
      )}
    </div>
  );
}
