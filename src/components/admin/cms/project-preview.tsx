import type { ProjectStage } from "@/domain/content/types";
import { ProjectStatusBadge } from "@/components/ui/project-status-badge";

interface ProjectPreviewProps {
  project: Record<string, unknown>;
  categories: string[];
  skills: string[];
}

const sectionFields = [
  ["Problem & motivation", "problem"],
  ["What was built", "solution"],
  ["My role & contribution", "contribution"],
  ["Technical approach", "technical_details"],
  ["Challenges", "challenges"],
  ["Lessons learned", "learnings"],
  ["Results", "results"],
] as const;

export function ProjectPreview({ project, categories, skills }: ProjectPreviewProps) {
  const status = (project.status ?? "in_progress") as ProjectStage;

  return (
    <div className="rounded-2xl border border-accent/30 bg-background p-5 sm:p-8 lg:p-12">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-amber-300/20 bg-amber-300/5 px-4 py-3">
        <p className="text-sm text-amber-100">Authenticated draft preview. This state is not public.</p>
        <span className="font-mono text-[0.58rem] uppercase tracking-[0.14em] text-amber-200">
          {String(project.publication_status ?? "draft")}
        </span>
      </div>

      <article>
        <header className="grid gap-8 border-b border-line pb-12 lg:grid-cols-12">
          <div className="lg:col-span-9">
            <div className="flex flex-wrap items-center gap-5">
              <ProjectStatusBadge status={status} />
              {categories.map((category) => (
                <span key={category} className="font-mono text-[0.62rem] uppercase tracking-[0.14em] text-muted">
                  {category}
                </span>
              ))}
            </div>
            <h1 className="mt-6 font-display text-6xl leading-[0.9] tracking-[-0.055em] sm:text-8xl">
              {String(project.title ?? "Untitled project")}
            </h1>
            {project.subtitle ? (
              <p className="mt-7 max-w-3xl font-display text-2xl leading-tight text-muted">
                {String(project.subtitle)}
              </p>
            ) : null}
          </div>
        </header>

        <div className="grid gap-12 py-12 lg:grid-cols-12">
          <aside className="lg:col-span-3">
            <p className="font-mono text-[0.62rem] uppercase tracking-[0.14em] text-muted">Summary</p>
            <p className="mt-4 leading-7 text-foreground">{String(project.summary ?? "")}</p>
            {skills.length > 0 ? (
              <div className="mt-7 flex flex-wrap gap-2">
                {skills.map((skill) => (
                  <span key={skill} className="rounded-full border border-line px-3 py-1.5 font-mono text-[0.58rem] uppercase tracking-[0.1em] text-muted">
                    {skill}
                  </span>
                ))}
              </div>
            ) : null}
          </aside>

          <div className="lg:col-span-9">
            <div className="divide-y divide-line border-y border-line">
              {sectionFields.map(([title, field]) => {
                const content = project[field];

                return content ? (
                  <section key={field} className="grid gap-4 py-8 md:grid-cols-[14rem_1fr] md:gap-7">
                    <h2 className="font-mono text-[0.62rem] uppercase tracking-[0.14em] text-accent">{title}</h2>
                    <p className="text-lg leading-8 text-muted">{String(content)}</p>
                  </section>
                ) : null;
              })}
            </div>
          </div>
        </div>
      </article>
    </div>
  );
}
