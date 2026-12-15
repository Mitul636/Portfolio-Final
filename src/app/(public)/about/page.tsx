import type { Metadata } from "next";
import Link from "next/link";

import { ButtonLink } from "@/components/ui/button-link";
import { ArrowUpRightIcon } from "@/components/ui/icons";
import { pickLocalized } from "@/domain/i18n/localize";
import { getLocale } from "@/lib/locale";
import { buildPageMetadata } from "@/lib/seo";
import { getPublicHomeContent } from "@/server/repositories/public-content";

export const metadata: Metadata = buildPageMetadata({
  title: "About",
  description:
    "About Mitul, a student developer learning through practical software, AI, and infrastructure projects.",
  path: "/about",
  type: "profile",
});

export default async function AboutPage() {
  const [{ profile, focusAreas, education }, locale] = await Promise.all([
    getPublicHomeContent(),
    getLocale(),
  ]);
  const summary = pickLocalized(profile.summary, profile.summaryBn, locale) ?? profile.summary;

  return (
    <div className="mx-auto max-w-[1440px] px-5 py-20 sm:px-8 sm:py-28 lg:px-12 lg:py-36">
      <p className="font-mono text-[0.68rem] uppercase tracking-[0.18em] text-accent">01 / About</p>
      <h1 className="mt-7 max-w-6xl font-display text-6xl leading-[0.9] tracking-[-0.055em] sm:text-8xl lg:text-[8rem]">
        Learning by building, not by collecting titles.
      </h1>

      <div className="mt-20 grid gap-14 border-t border-line pt-12 lg:grid-cols-12 lg:gap-8">
        <div className="lg:col-span-4">
          <p className="font-mono text-[0.65rem] uppercase tracking-[0.16em] text-muted">Current context</p>
          <div className="mt-6 space-y-7">
            <div>
              <h2 className="font-display text-2xl tracking-[-0.03em]">{profile.displayName}</h2>
              <p className="mt-2 text-sm text-muted">Student developer · {profile.location}</p>
            </div>
            {education.map((item) => (
              <div key={item.id}>
                <h2 className="font-display text-2xl tracking-[-0.03em]">{item.institution}</h2>
                <p className="mt-2 text-sm text-accent">{item.level} · {item.field}</p>
                {item.dateLabel ? <p className="mt-2 text-xs text-muted">{item.dateLabel}</p> : null}
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-8">
          <p className="max-w-3xl font-display text-3xl leading-tight tracking-[-0.035em] sm:text-5xl">
            {summary}
          </p>
          <p className="mt-10 max-w-2xl text-lg leading-8 text-muted">
            My approach is practical and iterative: learn a concept, use it in a real build, understand what fails, and improve the system. This portfolio is designed to grow alongside that work.
          </p>

          <div className="mt-16 grid gap-px overflow-hidden rounded-[1.5rem] border border-line bg-line sm:grid-cols-2">
            {focusAreas.map((area) => (
              <div key={area.id} className="bg-surface p-6 sm:p-8">
                <p className="font-mono text-[0.62rem] uppercase tracking-[0.16em] text-accent">{area.index}</p>
                <h3 className="mt-5 font-display text-2xl tracking-[-0.03em]">{area.title}</h3>
                <p className="mt-3 leading-7 text-muted">{area.description}</p>
              </div>
            ))}
          </div>

          <div className="mt-12 flex flex-wrap gap-3">
            <ButtonLink href="/work">
              Explore projects
              <ArrowUpRightIcon className="h-4 w-4" />
            </ButtonLink>
            <ButtonLink href="/contact" variant="secondary">
              Get in touch
            </ButtonLink>
          </div>

          <p className="mt-8 text-sm text-muted">
            Prefer a direct introduction?{" "}
            <Link href={`mailto:${profile.email}`} className="text-accent underline underline-offset-4">
              {profile.email}
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
