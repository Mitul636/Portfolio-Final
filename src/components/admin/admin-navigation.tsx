"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const workspaceNavigation = [
  { label: "Overview", href: "/admin" },
] as const;

const contentNavigation = [
  { label: "Profile", href: "/admin/profile" },
  { label: "Focus Areas", href: "/admin/focus-areas" },
  { label: "Links", href: "/admin/links" },
  { label: "Projects", href: "/admin/projects" },
  { label: "Skills", href: "/admin/skills" },
  { label: "Skill Categories", href: "/admin/skill-categories" },
  { label: "Project Categories", href: "/admin/project-categories" },
  { label: "Project Changelog", href: "/admin/project-changelog" },
  { label: "Experience", href: "/admin/experience" },
  { label: "Organizations", href: "/admin/organizations" },
  { label: "Education", href: "/admin/education" },
  { label: "Certifications", href: "/admin/certifications" },
  { label: "Achievements", href: "/admin/achievements" },
  { label: "Now", href: "/admin/now" },
  { label: "Notes", href: "/admin/notes" },
  { label: "Résumé", href: "/admin/resume" },
  { label: "Media", href: "/admin/media" },
  { label: "Messages", href: "/admin/messages" },
  { label: "Settings", href: "/admin/settings" },
] as const;

export function AdminNavigation() {
  const pathname = usePathname();

  return (
    <nav aria-label="Admin navigation" className="space-y-7">
      <div>
        <p className="px-3 font-mono text-[0.6rem] uppercase tracking-[0.18em] text-muted">Workspace</p>
        <ul className="mt-3 space-y-1">
          {workspaceNavigation.map((item) => {
            const isActive = pathname === item.href;

            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={isActive ? "page" : undefined}
                  className={`flex min-h-11 items-center justify-between rounded-xl px-3 text-sm transition-colors ${
                    isActive ? "bg-accent text-background" : "text-muted hover:bg-white/5 hover:text-foreground"
                  }`}
                >
                  {item.label}
                  <span className="font-mono text-[0.58rem] uppercase tracking-[0.12em] opacity-70">Live</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>

      <div>
        <p className="px-3 font-mono text-[0.6rem] uppercase tracking-[0.18em] text-muted">Content modules</p>
        <ul className="mt-3 space-y-0.5">
          {contentNavigation.map((item) => {
            const isActive = pathname === item.href;

            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={isActive ? "page" : undefined}
                  className={`flex min-h-10 items-center rounded-xl px-3 text-sm transition-colors ${
                    isActive ? "bg-white/8 text-foreground" : "text-muted hover:bg-white/5 hover:text-foreground"
                  }`}
                >
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </nav>
  );
}
