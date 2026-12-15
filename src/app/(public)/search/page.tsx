import type { Metadata } from "next";
import Link from "next/link";

import { getUiStrings } from "@/domain/i18n/strings";
import { getLocale } from "@/lib/locale";
import { buildPageMetadata } from "@/lib/seo";
import { searchPublicContent } from "@/server/repositories/public-content";

export const metadata: Metadata = buildPageMetadata({
  title: "Search",
  description: "Search published projects, notes, and skills.",
  path: "/search",
  noIndex: true,
});

interface SearchPageProps {
  searchParams: Promise<{ q?: string }>;
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const locale = await getLocale();
  const strings = getUiStrings(locale);
  const { q } = await searchParams;
  const query = q ?? "";
  const results = await searchPublicContent(query);

  return (
    <div className="mx-auto max-w-4xl px-5 py-20 sm:px-8 sm:py-28 lg:py-36">
      <p className="font-mono text-[0.68rem] uppercase tracking-[0.18em] text-accent">01 / Search</p>
      <h1 className="mt-7 font-display text-6xl leading-[0.9] tracking-[-0.055em] sm:text-8xl">
        {strings.actions.search}
      </h1>

      <form action="/search" method="get" className="mt-10 flex flex-col gap-3 sm:flex-row">
        <label htmlFor="search-query" className="sr-only">
          {strings.labels.searchPlaceholder}
        </label>
        <input
          id="search-query"
          name="q"
          type="search"
          defaultValue={query}
          placeholder={strings.labels.searchPlaceholder}
          className="min-h-12 flex-1 rounded-full border border-line bg-surface px-5 text-sm outline-none transition-colors focus:border-accent"
        />
        <button
          type="submit"
          className="min-h-12 rounded-full bg-accent px-6 text-sm font-semibold text-background transition-colors hover:opacity-90"
        >
          {strings.actions.search}
        </button>
      </form>

      {query.trim() ? (
        results.length > 0 ? (
          <ul className="mt-12 divide-y divide-line border-y border-line">
            {results.map((result) => (
              <li key={`${result.type}-${result.href}-${result.title}`} className="py-7">
                <p className="font-mono text-[0.6rem] uppercase tracking-[0.16em] text-accent">{result.type}</p>
                <h2 className="mt-3 font-display text-2xl tracking-[-0.03em] sm:text-3xl">
                  <Link href={result.href} className="transition-colors hover:text-accent">
                    {result.title}
                  </Link>
                </h2>
                {result.summary ? <p className="mt-3 max-w-2xl leading-7 text-muted">{result.summary}</p> : null}
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-12 border border-dashed border-line px-6 py-14 text-center text-muted">
            {strings.labels.noResults}
          </p>
        )
      ) : (
        <p className="mt-12 text-muted">
          Enter a term to search published projects, notes, and skills. Only published content is searchable.
        </p>
      )}
    </div>
  );
}
