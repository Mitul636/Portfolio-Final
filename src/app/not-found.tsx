import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-[70svh] max-w-3xl flex-col justify-center px-5 py-24 sm:px-8">
      <p className="font-mono text-[0.68rem] uppercase tracking-[0.18em] text-accent">404 / Not found</p>
      <h1 className="mt-7 font-display text-6xl leading-[0.9] tracking-[-0.055em] sm:text-8xl">
        This page does not exist.
      </h1>
      <p className="mt-8 max-w-xl text-lg leading-8 text-muted">
        The link may be outdated, or the content may not be published yet.
      </p>
      <div className="mt-10 flex flex-wrap gap-3">
        <Link
          href="/"
          className="inline-flex min-h-11 items-center rounded-full bg-accent px-5 text-sm font-semibold text-background transition-colors hover:opacity-90"
        >
          Back home
        </Link>
        <Link
          href="/work"
          className="inline-flex min-h-11 items-center rounded-full border border-line px-5 text-sm font-semibold transition-colors hover:border-accent hover:text-accent"
        >
          Browse projects
        </Link>
      </div>
    </main>
  );
}
