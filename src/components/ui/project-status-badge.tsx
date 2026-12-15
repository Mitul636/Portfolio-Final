import type { ProjectStage } from "@/domain/content/types";

const labels: Record<ProjectStage, string> = {
  concept: "Concept",
  in_progress: "In progress",
  prototype: "Prototype",
  completed: "Completed",
};

export function ProjectStatusBadge({ status }: { status: ProjectStage }) {
  return (
    <span className="inline-flex items-center gap-2 font-mono text-[0.68rem] uppercase tracking-[0.14em] text-accent">
      <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
      {labels[status]}
    </span>
  );
}
