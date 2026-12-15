import type { Metadata } from "next";
import Link from "next/link";

import { ArrowUpRightIcon } from "@/components/ui/icons";
import { Reveal } from "@/components/ui/reveal";
import { buildPageMetadata } from "@/lib/seo";
import { getPublicHomeContent, getPublicNowEntries } from "@/server/repositories/public-content";

export const metadata: Metadata = buildPageMetadata({
  title: "Now",
  description: "What Mitul is building, learning, and working on right now.",
  path: "/now",
});

export default async function NowPage() {
  const [entries, { profile }] = await Promise.all([getPublicNowEntries(), getPublicHomeContent()]);
  const currentEntries = entries.filter((entry) => entry.status === "current");
  const upcomingEntries = entries.filter((entry) => entry.status === "upcoming");

  return (
    <div className="mx-auto max-w-[1440px] px-5 py-20 sm:px-8 sm:py-28 lg:px-12 lg:py-36">
      <p className="font-mono text-[0.68rem] uppercase tracking-[0.18em] text-accent">01 / Now</p>
      <h1 className="mt-7 max-w-5xl font-display text-6xl leading-[0.9] tracking-[-0.055em] sm:text-8xl lg:text-[8rem]">
        What is happening right now.
      </h1>
      <p className="mt-8 max-w-2xl text-lg leading-8 text-muted">
        A short, honest snapshot of what {profile.displayName || "I"} am building and learning at the moment. Published
        entries are managed from the admin CMS and can be updated at any time.
      </p>

      {currentEntries.length > 0 ? (
        <section className="mt-16 grid gap-px overflow-hidden rounded-[1.5rem] border border-line bg-line lg:grid-cols-2">
          {currentEntries.map((entry) => (
            <Reveal key={entry.id}>
              <article className="h-full bg-surface p-6 sm:p-8">
                <div className="flex items-center justify-between gap-4">
                  <p className="font-mono text-[0.62rem] uppercase tracking-[0.16em] text-accent">{entry.category}</p>
                  {entry.dateLabel ? (
                    <p className="font-mono text-[0.62rem] uppercase tracking-[0.16em] text-muted">{entry.dateLabel}</p>
                  ) : null}
                </div>
                <h2 className="mt-5 font-display text-3xl tracking-[-0.035em]">{entry.title}</h2>
                <p className="mt-4 leading-7 text-muted">{entry.summary}</p>
              </article>
            </Reveal>
          ))}
        </section>
      ) : (
        <p className="mt-16 border border-dashed border-line px-6 py-16 text-center text-muted">
          No current focus has been published yet.
        </p>
      )}

      {upcomingEntries.length > 0 ? (
        <section className="mt-16 border-t border-line pt-10">
          <h2 className="font-display text-3xl tracking-[-0.035em]">Next</h2>
          <ul className="mt-6 grid gap-4 sm:grid-cols-2">
            {upcomingEntries.map((entry) => (
              <li key={entry.id} className="rounded-2xl border border-line p-5">
                <p className="font-mono text-[0.62rem] uppercase tracking-[0.16em] text-muted">{entry.category}</p>
                <h3 className="mt-3 font-display text-xl tracking-[-0.03em]">{entry.title}</h3>
                <p className="mt-2 leading-7 text-muted">{entry.summary}</p>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <div className="mt-14 flex flex-wrap gap-3">
        <Link
          href="/notes"
          className="inline-flex min-h-11 items-center gap-2 rounded-full bg-accent px-5 text-sm font-semibold text-background transition-colors hover:opacity-90"
        >
          Read notes
          <ArrowUpRightIcon className="h-4 w-4" />
        </Link>
        <Link
          href="/work"
          className="inline-flex min-h-11 items-center gap-2 rounded-full border border-line px-5 text-sm font-semibold transition-colors hover:border-accent hover:text-accent"
        >
          See projects
        </Link>
      </div>
    </div>
  );
}
