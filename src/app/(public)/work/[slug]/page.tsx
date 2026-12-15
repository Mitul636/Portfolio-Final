import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import { ProjectStatusBadge } from "@/components/ui/project-status-badge";
import { pickLocalized } from "@/domain/i18n/localize";
import { buildProjectSchema } from "@/domain/seo/structured-data";
import { getLocale } from "@/lib/locale";
import { buildPageMetadata, getSiteUrl } from "@/lib/seo";
import { getPublishedProject, getPublicChangelog } from "@/server/repositories/public-content";

interface ProjectPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: ProjectPageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = await getPublishedProject(slug);

  if (!project) {
    return { title: "Project not found" };
  }

  return buildPageMetadata({
    title: project.title,
    description: project.summary,
    path: `/work/${project.slug}`,
    type: "article",
  });
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  const { slug } = await params;
  const [project, locale] = await Promise.all([getPublishedProject(slug), getLocale()]);

  if (!project) {
    notFound();
  }

  const changelog = await getPublicChangelog(project.id);
  const structuredData = buildProjectSchema(project, getSiteUrl());

  const title = pickLocalized(project.title, project.titleBn, locale) ?? project.title;
  const subtitle = pickLocalized(project.subtitle, project.subtitleBn, locale);
  const summary = pickLocalized(project.summary, project.summaryBn, locale) ?? project.summary;

  const sections = [
    ["Problem & motivation", pickLocalized(project.problem, project.problemBn, locale)],
    ["What was built", pickLocalized(project.solution, project.solutionBn, locale)],
    ["My role & contribution", project.contribution],
    ["Technical approach", project.technicalDetails],
    ["Challenges", project.challenges],
    ["Lessons learned", project.learnings],
    ["Results", project.results],
  ] as const;

  return (
    <article className="mx-auto max-w-[1440px] px-5 py-20 sm:px-8 sm:py-28 lg:px-12 lg:py-36">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <header className="grid gap-10 border-b border-line pb-16 lg:grid-cols-12 lg:gap-8">
        <div className="lg:col-span-9">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <ProjectStatusBadge status={project.status} />
            <span className="font-mono text-[0.65rem] uppercase tracking-[0.15em] text-muted">
              {project.category}
            </span>
            {project.startDateLabel ? (
              <span className="font-mono text-[0.65rem] uppercase tracking-[0.15em] text-muted">
                Since {project.startDateLabel}
              </span>
            ) : null}
          </div>
          <h1 className="mt-7 font-display text-6xl leading-[0.9] tracking-[-0.055em] sm:text-8xl lg:text-[8rem]">
            {title}
          </h1>
          {subtitle ? (
            <p className="mt-8 max-w-3xl font-display text-2xl leading-tight tracking-[-0.025em] text-muted sm:text-3xl">
              {subtitle}
            </p>
          ) : null}
        </div>
      </header>

      <div className="grid gap-14 py-16 lg:grid-cols-12 lg:gap-8">
        <aside className="lg:col-span-3">
          <p className="font-mono text-[0.65rem] uppercase tracking-[0.16em] text-muted">Project summary</p>
          <p className="mt-5 leading-7 text-foreground">{summary}</p>
          {project.technologies.length > 0 ? (
            <div className="mt-8 flex flex-wrap gap-2">
              {project.technologies.map((technology) => (
                <span
                  key={technology}
                  className="rounded-full border border-line px-3 py-1.5 font-mono text-[0.6rem] uppercase tracking-[0.12em] text-muted"
                >
                  {technology}
                </span>
              ))}
            </div>
          ) : null}
        </aside>

        <div className="lg:col-span-9">
          <div className="divide-y divide-line border-y border-line">
            {sections.map(([title, content]) =>
              content ? (
                <section key={title} className="grid gap-5 py-9 md:grid-cols-[14rem_1fr] md:gap-8">
                  <h2 className="font-mono text-[0.65rem] uppercase tracking-[0.16em] text-accent">{title}</h2>
                  <p className="max-w-3xl text-lg leading-8 text-muted">{content}</p>
                </section>
              ) : null,
            )}
          </div>

          {project.features.length > 0 ? (
            <section className="grid gap-5 border-b border-line py-9 md:grid-cols-[14rem_1fr] md:gap-8">
              <h2 className="font-mono text-[0.65rem] uppercase tracking-[0.16em] text-accent">Key features</h2>
              <ul className="grid gap-6 sm:grid-cols-2">
                {project.features.map((feature) => (
                  <li key={feature.id} className="border-l border-line pl-5">
                    <h3 className="font-display text-lg tracking-[-0.02em] text-foreground">{feature.title}</h3>
                    {feature.description ? (
                      <p className="mt-2 leading-7 text-muted">{feature.description}</p>
                    ) : null}
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {project.gallery.length > 0 ? (
            <section className="grid gap-5 border-b border-line py-9 md:grid-cols-[14rem_1fr] md:gap-8">
              <h2 className="font-mono text-[0.65rem] uppercase tracking-[0.16em] text-accent">Gallery</h2>
              <div className="grid gap-5 sm:grid-cols-2">
                {project.gallery.map((image) => (
                  <figure key={image.id} className="overflow-hidden rounded-2xl border border-line">
                    <Image
                      src={image.url}
                      alt={image.altText ?? ""}
                      width={1200}
                      height={800}
                      className="h-full w-full object-cover"
                    />
                    {image.caption ? (
                      <figcaption className="px-4 py-3 font-mono text-[0.65rem] uppercase tracking-[0.14em] text-muted">
                        {image.caption}
                      </figcaption>
                    ) : null}
                  </figure>
                ))}
              </div>
            </section>
          ) : null}

          {project.links.length > 0 || project.repositoryUrl || project.demoUrl || project.videoUrl ? (
            <section className="grid gap-5 border-b border-line py-9 md:grid-cols-[14rem_1fr] md:gap-8">
              <h2 className="font-mono text-[0.65rem] uppercase tracking-[0.16em] text-accent">Links</h2>
              <div className="flex flex-wrap gap-3">
                {project.repositoryUrl ? (
                  <a
                    href={project.repositoryUrl}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="inline-flex min-h-11 items-center rounded-full border border-line px-5 text-sm font-semibold transition-colors hover:border-accent hover:text-accent"
                  >
                    Repository
                  </a>
                ) : null}
                {project.demoUrl ? (
                  <a
                    href={project.demoUrl}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="inline-flex min-h-11 items-center rounded-full border border-line px-5 text-sm font-semibold transition-colors hover:border-accent hover:text-accent"
                  >
                    Live demo
                  </a>
                ) : null}
                {project.videoUrl ? (
                  <a
                    href={project.videoUrl}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="inline-flex min-h-11 items-center rounded-full border border-line px-5 text-sm font-semibold transition-colors hover:border-accent hover:text-accent"
                  >
                    Demo video
                  </a>
                ) : null}
                {project.links.map((link) => (
                  <a
                    key={link.id}
                    href={link.href}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="inline-flex min-h-11 items-center rounded-full border border-line px-5 text-sm font-semibold transition-colors hover:border-accent hover:text-accent"
                  >
                    {link.label}
                  </a>
                ))}
              </div>
            </section>
          ) : null}

          {changelog.length > 0 ? (
            <section className="grid gap-5 border-b border-line py-9 md:grid-cols-[14rem_1fr] md:gap-8">
              <h2 className="font-mono text-[0.65rem] uppercase tracking-[0.16em] text-accent">Changelog</h2>
              <ol className="grid gap-6">
                {changelog.map((entry) => (
                  <li key={entry.id} className="border-l border-line pl-5">
                    <div className="flex flex-wrap items-center gap-3">
                      <p className="font-mono text-[0.6rem] uppercase tracking-[0.16em] text-accent">
                        {entry.kind === "learning" ? "Learning" : "Update"}
                      </p>
                      {entry.occurredOn ? (
                        <p className="font-mono text-[0.6rem] uppercase tracking-[0.16em] text-muted">
                          {entry.occurredOn}
                        </p>
                      ) : null}
                    </div>
                    <h3 className="mt-2 font-display text-xl tracking-[-0.03em]">{entry.title}</h3>
                    {entry.body ? <p className="mt-2 leading-7 text-muted">{entry.body}</p> : null}
                  </li>
                ))}
              </ol>
            </section>
          ) : null}

          {project.relatedProjects.length > 0 ? (
            <section className="grid gap-5 border-b border-line py-9 md:grid-cols-[14rem_1fr] md:gap-8">
              <h2 className="font-mono text-[0.65rem] uppercase tracking-[0.16em] text-accent">
                Related projects
              </h2>
              <div className="grid gap-5 sm:grid-cols-2">
                {project.relatedProjects.map((related) => (
                  <Link
                    key={related.id}
                    href={`/work/${related.slug}`}
                    className="rounded-2xl border border-line p-5 transition-colors hover:border-accent"
                  >
                    <h3 className="font-display text-xl tracking-[-0.03em] text-foreground">{related.title}</h3>
                    {related.summary ? (
                      <p className="mt-3 leading-7 text-muted">{related.summary}</p>
                    ) : null}
                  </Link>
                ))}
              </div>
            </section>
          ) : null}

          <Link
            href="/work"
            className="mt-12 inline-flex min-h-11 items-center gap-2 rounded-full border border-line px-5 text-sm font-semibold transition-colors hover:border-accent hover:text-accent"
          >
            Back to all work
          </Link>
        </div>
      </div>
    </article>
  );
}
