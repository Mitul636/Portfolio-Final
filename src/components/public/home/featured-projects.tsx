import Link from "next/link";

import { SectionHeading } from "@/components/public/section-heading";
import { ArrowUpRightIcon } from "@/components/ui/icons";
import { ProjectStatusBadge } from "@/components/ui/project-status-badge";
import type { ProjectSummary } from "@/domain/content/types";

export function FeaturedProjects({ projects }: { projects: ProjectSummary[] }) {
  return (
    <section className="mx-auto max-w-[1440px] px-5 py-24 sm:px-8 sm:py-32 lg:px-12 lg:py-40">
      <SectionHeading
        index="01"
        eyebrow="Selected work"
        title="Proof through projects, not promises."
        description="A growing archive of practical builds. Each project is shown with only the details and evidence currently available."
      />

      {projects.length > 0 ? (
        <div className="mt-16 grid gap-5 lg:mt-20 lg:grid-cols-2">
          {projects.map((project, index) => (
            <article
              key={project.id}
              className="group relative overflow-hidden rounded-[1.75rem] border border-line bg-surface transition-colors hover:border-accent/60"
            >
              <div className="relative min-h-72 overflow-hidden border-b border-line bg-background p-6 sm:min-h-96 sm:p-8">
                <div className="absolute inset-0 opacity-60 [background-image:linear-gradient(var(--line)_1px,transparent_1px),linear-gradient(90deg,var(--line)_1px,transparent_1px)] [background-size:48px_48px]" />
                <div className="relative flex items-start justify-between">
                  <ProjectStatusBadge status={project.status} />
                  <span className="font-mono text-[0.65rem] uppercase tracking-[0.16em] text-muted">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                </div>
                <div className="absolute inset-x-6 bottom-6 sm:inset-x-8 sm:bottom-8">
                  <p className="font-mono text-[0.62rem] uppercase tracking-[0.18em] text-muted">
                    {project.category}
                  </p>
                  <p className="mt-2 font-display text-5xl font-semibold tracking-[-0.05em] text-accent sm:text-7xl">
                    {project.title
                      .split(" ")
                      .map((word) => word[0])
                      .join("")}
                  </p>
                </div>
              </div>

              <div className="flex min-h-64 flex-col p-6 sm:p-8">
                <h3 className="font-display text-3xl tracking-[-0.035em] sm:text-4xl">{project.title}</h3>
                <p className="mt-4 max-w-xl leading-7 text-muted">{project.summary}</p>
                <div className="mt-auto flex items-end justify-between gap-4 pt-8">
                  <div>
                    {project.startDateLabel ? (
                      <p className="font-mono text-[0.65rem] uppercase tracking-[0.14em] text-muted">
                        Since {project.startDateLabel}
                      </p>
                    ) : null}
                  </div>
                  <Link
                    href={`/work/${project.slug}`}
                    className="inline-flex min-h-11 items-center gap-2 rounded-full border border-line px-4 text-xs font-semibold uppercase tracking-[0.12em] transition-colors group-hover:border-accent group-hover:text-accent"
                  >
                    View project
                    <ArrowUpRightIcon className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="mt-16 border border-dashed border-line px-6 py-16 text-center text-muted">
          No published projects are available yet.
        </div>
      )}
    </section>
  );
}
