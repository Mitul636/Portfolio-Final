"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";

import { ArrowUpRightIcon } from "@/components/ui/icons";
import { ProjectStatusBadge } from "@/components/ui/project-status-badge";
import { Reveal } from "@/components/ui/reveal";
import type { ProjectSummary } from "@/domain/content/types";

interface HoverPreview {
  project: ProjectSummary;
  x: number;
  y: number;
}

export function WorkArchive({ projects }: { projects: ProjectSummary[] }) {
  const [category, setCategory] = useState("all");
  const [status, setStatus] = useState("all");
  const [preview, setPreview] = useState<HoverPreview | null>(null);
  const supportsHover = useRef(false);

  useEffect(() => {
    supportsHover.current = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  }, []);

  const categories = useMemo(
    () => Array.from(new Set(projects.map((project) => project.category))).sort(),
    [projects],
  );

  const statuses = useMemo(
    () => Array.from(new Set(projects.map((project) => project.status))),
    [projects],
  );

  const visibleProjects = projects.filter(
    (project) =>
      (category === "all" || project.category === category) &&
      (status === "all" || project.status === status),
  );

  const updatePreview = (event: React.MouseEvent, project: ProjectSummary) => {
    if (!supportsHover.current) {
      return;
    }

    setPreview({
      project,
      x: Math.min(event.clientX + 28, window.innerWidth - 320),
      y: Math.max(event.clientY - 120, 16),
    });
  };

  return (
    <div>
      <div className="grid gap-4 border-y border-line py-6 sm:grid-cols-2 lg:max-w-3xl">
        <label className="grid gap-2">
          <span className="font-mono text-[0.62rem] uppercase tracking-[0.16em] text-muted">Category</span>
          <select
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            className="min-h-11 rounded-full border border-line bg-surface px-4 text-sm text-foreground"
          >
            <option value="all">All categories</option>
            {categories.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>
        <label className="grid gap-2">
          <span className="font-mono text-[0.62rem] uppercase tracking-[0.16em] text-muted">Status</span>
          <select
            value={status}
            onChange={(event) => setStatus(event.target.value)}
            className="min-h-11 rounded-full border border-line bg-surface px-4 text-sm text-foreground"
          >
            <option value="all">All statuses</option>
            {statuses.map((item) => (
              <option key={item} value={item}>
                {item.replace("_", " ")}
              </option>
            ))}
          </select>
        </label>
      </div>

      {visibleProjects.length > 0 ? (
        <div className="mt-10 divide-y divide-line border-b border-line">
          {visibleProjects.map((project, index) => (
            <Reveal key={project.id}>
              <article
                className="group grid gap-6 py-9 md:grid-cols-[5rem_1fr_auto] md:items-start"
                onMouseEnter={(event) => {
                  updatePreview(event, project);
                }}
                onMouseMove={(event) => {
                  updatePreview(event, project);
                }}
                onMouseLeave={() => setPreview(null)}
              >
                <p className="font-mono text-[0.65rem] tracking-[0.16em] text-accent">
                  {String(index + 1).padStart(2, "0")}
                </p>
                <div>
                  <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
                    <ProjectStatusBadge status={project.status} />
                    <span className="font-mono text-[0.62rem] uppercase tracking-[0.14em] text-muted">
                      {project.category}
                    </span>
                  </div>
                  <h2 className="mt-4 font-display text-4xl tracking-[-0.04em] sm:text-5xl">
                    <Link href={`/work/${project.slug}`} className="transition-colors group-hover:text-accent">
                      {project.title}
                    </Link>
                  </h2>
                  <p className="mt-4 max-w-2xl leading-7 text-muted">{project.summary}</p>
                  {project.coverImageUrl ? (
                    <div className="mt-6 overflow-hidden rounded-2xl border border-line lg:hidden">
                      <Image
                        src={project.coverImageUrl}
                        alt={project.title}
                        width={1200}
                        height={675}
                        className="h-full w-full object-cover"
                      />
                    </div>
                  ) : null}
                </div>
                <Link
                  href={`/work/${project.slug}`}
                  className="inline-flex min-h-11 w-fit items-center gap-2 rounded-full border border-line px-4 text-xs font-semibold uppercase tracking-[0.12em] transition-colors group-hover:border-accent group-hover:text-accent md:justify-self-end"
                >
                  View project
                  <ArrowUpRightIcon className="h-4 w-4" />
                </Link>
              </article>
            </Reveal>
          ))}
        </div>
      ) : (
        <div className="mt-10 border border-dashed border-line px-6 py-16 text-center">
          <p className="font-display text-2xl">No matching projects.</p>
          <button
            type="button"
            onClick={() => {
              setCategory("all");
              setStatus("all");
            }}
            className="mt-4 text-sm text-accent underline underline-offset-4"
          >
            Clear all filters
          </button>
        </div>
      )}

      {preview ? (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed z-40 hidden w-72 lg:block"
          style={{ left: preview.x, top: preview.y }}
        >
          <div className="overflow-hidden rounded-2xl border border-line bg-surface shadow-2xl shadow-black/40">
            {preview.project.coverImageUrl ? (
              <Image
                src={preview.project.coverImageUrl}
                alt=""
                width={720}
                height={405}
                className="h-40 w-full object-cover"
              />
            ) : null}
            <div className="p-4">
              <p className="font-display text-lg tracking-[-0.03em]">{preview.project.title}</p>
              <p className="mt-2 line-clamp-3 text-xs leading-5 text-muted">{preview.project.summary}</p>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
