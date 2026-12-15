import type { Metadata } from "next";

import { WorkArchive } from "@/components/public/work-archive";
import { pickLocalized } from "@/domain/i18n/localize";
import { getLocale } from "@/lib/locale";
import { buildPageMetadata } from "@/lib/seo";
import { getPublicHomeContent } from "@/server/repositories/public-content";

export const metadata: Metadata = buildPageMetadata({
  title: "Work",
  description: "A filterable archive of Mitul's software, AI, and infrastructure projects.",
  path: "/work",
});

export default async function WorkPage() {
  const [{ projects }, locale] = await Promise.all([getPublicHomeContent(), getLocale()]);
  const localizedProjects = projects.map((project) => ({
    ...project,
    title: pickLocalized(project.title, project.titleBn, locale) ?? project.title,
    summary: pickLocalized(project.summary, project.summaryBn, locale) ?? project.summary,
  }));

  return (
    <div className="mx-auto max-w-[1440px] px-5 py-20 sm:px-8 sm:py-28 lg:px-12 lg:py-36">
      <p className="font-mono text-[0.68rem] uppercase tracking-[0.18em] text-accent">01 / Project archive</p>
      <h1 className="mt-7 max-w-5xl font-display text-6xl leading-[0.9] tracking-[-0.055em] sm:text-8xl lg:text-[8rem]">
        Selected work, documented honestly.
      </h1>
      <p className="mt-8 max-w-2xl text-lg leading-8 text-muted">
        Browse published projects by category and status. Optional case-study sections remain hidden until verified.
      </p>
      <div className="mt-16">
        <WorkArchive projects={localizedProjects} />
      </div>
    </div>
  );
}
