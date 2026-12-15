import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { NoteBody } from "@/components/public/note-body";
import { pickLocalized } from "@/domain/i18n/localize";
import { buildNoteSchema } from "@/domain/seo/structured-data";
import { getLocale } from "@/lib/locale";
import { buildPageMetadata, getSiteUrl } from "@/lib/seo";
import { getPublicNote } from "@/server/repositories/public-content";

interface NotePageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: NotePageProps): Promise<Metadata> {
  const { slug } = await params;
  const note = await getPublicNote(slug);

  if (!note) {
    return { title: "Note not found" };
  }

  return buildPageMetadata({
    title: note.seoTitle || note.title,
    description: note.seoDescription || note.summary,
    path: `/notes/${note.slug}`,
    type: "article",
    publishedTime: note.publishedAt,
    tags: note.tags,
  });
}

export default async function NotePage({ params }: NotePageProps) {
  const { slug } = await params;
  const [note, locale] = await Promise.all([getPublicNote(slug), getLocale()]);

  if (!note) {
    notFound();
  }

  const title = pickLocalized(note.title, note.titleBn, locale) ?? note.title;
  const summary = pickLocalized(note.summary, note.summaryBn, locale);
  const body = pickLocalized(note.body, note.bodyBn, locale) ?? note.body;
  const structuredData = buildNoteSchema(note, getSiteUrl());

  return (
    <article className="mx-auto max-w-[1440px] px-5 py-20 sm:px-8 sm:py-28 lg:px-12 lg:py-36">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <Link
        href="/notes"
        className="font-mono text-[0.68rem] uppercase tracking-[0.18em] text-accent transition-colors hover:text-foreground"
      >
        ← All notes
      </Link>

      <header className="mt-8 grid gap-8 border-b border-line pb-12 lg:grid-cols-12 lg:gap-8">
        <div className="lg:col-span-9">
          <h1 className="font-display text-5xl leading-[0.95] tracking-[-0.05em] sm:text-7xl">{title}</h1>
          {summary ? (
            <p className="mt-6 max-w-3xl text-lg leading-8 text-muted">{summary}</p>
          ) : null}
        </div>
        <div className="flex flex-col gap-3 lg:col-span-3">
          {note.readingTimeMinutes ? (
            <p className="font-mono text-[0.62rem] uppercase tracking-[0.16em] text-muted">
              {note.readingTimeMinutes} min read
            </p>
          ) : null}
          <div className="flex flex-wrap gap-2">
            {note.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-line px-3 py-1 font-mono text-[0.58rem] uppercase tracking-[0.14em] text-muted"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>
      </header>

      <div className="mt-12">
        <NoteBody body={body} />
      </div>

      <Link
        href="/notes"
        className="mt-14 inline-flex min-h-11 items-center gap-2 rounded-full border border-line px-5 text-sm font-semibold transition-colors hover:border-accent hover:text-accent"
      >
        Back to notes
      </Link>
    </article>
  );
}
