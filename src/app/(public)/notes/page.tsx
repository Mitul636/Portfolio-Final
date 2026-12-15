import type { Metadata } from "next";
import Link from "next/link";

import { ArrowUpRightIcon } from "@/components/ui/icons";
import { Reveal } from "@/components/ui/reveal";
import { pickLocalized } from "@/domain/i18n/localize";
import { getLocale } from "@/lib/locale";
import { buildPageMetadata } from "@/lib/seo";
import { getPublicNotes } from "@/server/repositories/public-content";

export const metadata: Metadata = buildPageMetadata({
  title: "Notes",
  description: "Technical notes and write-ups on software, AI, and infrastructure.",
  path: "/notes",
});

export default async function NotesPage() {
  const [notes, locale] = await Promise.all([getPublicNotes(), getLocale()]);
  const localizedNotes = notes.map((note) => ({
    ...note,
    title: pickLocalized(note.title, note.titleBn, locale) ?? note.title,
    summary: pickLocalized(note.summary, note.summaryBn, locale) ?? note.summary,
  }));

  return (
    <div className="mx-auto max-w-[1440px] px-5 py-20 sm:px-8 sm:py-28 lg:px-12 lg:py-36">
      <p className="font-mono text-[0.68rem] uppercase tracking-[0.18em] text-accent">01 / Notes</p>
      <h1 className="mt-7 max-w-5xl font-display text-6xl leading-[0.9] tracking-[-0.055em] sm:text-8xl lg:text-[8rem]">
        Working notes, kept in public.
      </h1>
      <p className="mt-8 max-w-2xl text-lg leading-8 text-muted">
        Short write-ups about problems I have solved, things I have learned, and the reasoning behind the work.
      </p>

      {notes.length > 0 ? (
        <div className="mt-16 divide-y divide-line border-y border-line">
          {localizedNotes.map((note, index) => (
            <Reveal key={note.id}>
              <article className="grid gap-6 py-9 md:grid-cols-[5rem_1fr_auto] md:items-start">
                <p className="font-mono text-[0.65rem] tracking-[0.16em] text-accent">
                  {String(index + 1).padStart(2, "0")}
                </p>
                <div>
                  <h2 className="font-display text-3xl tracking-[-0.035em] sm:text-4xl">
                    <Link href={`/notes/${note.slug}`} className="transition-colors hover:text-accent">
                      {note.title}
                    </Link>
                  </h2>
                  {note.summary ? <p className="mt-3 max-w-2xl leading-7 text-muted">{note.summary}</p> : null}
                  <div className="mt-4 flex flex-wrap items-center gap-3">
                    {note.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full border border-line px-3 py-1 font-mono text-[0.58rem] uppercase tracking-[0.14em] text-muted"
                      >
                        {tag}
                      </span>
                    ))}
                    {note.readingTimeMinutes ? (
                      <span className="font-mono text-[0.58rem] uppercase tracking-[0.14em] text-muted">
                        {note.readingTimeMinutes} min read
                      </span>
                    ) : null}
                  </div>
                </div>
                <Link
                  href={`/notes/${note.slug}`}
                  className="inline-flex min-h-11 w-fit items-center gap-2 rounded-full border border-line px-4 text-xs font-semibold uppercase tracking-[0.12em] transition-colors hover:border-accent hover:text-accent md:justify-self-end"
                >
                  Read note
                  <ArrowUpRightIcon className="h-3.5 w-3.5" />
                </Link>
              </article>
            </Reveal>
          ))}
        </div>
      ) : (
        <p className="mt-16 border border-dashed border-line px-6 py-16 text-center text-muted">
          No notes have been published yet.
        </p>
      )}
    </div>
  );
}
