import type { HomeContent, NoteSummary, NowEntry } from "@/domain/content/types";

export interface PortfolioExport {
  generatedAt: string;
  profile: {
    displayName: string;
    fullName: string;
    headline: string;
    summary: string;
    location: string;
    email: string;
    currentFocus: string;
    links: { label: string; url: string; kind: string }[];
  };
  focusAreas: { title: string; description: string }[];
  projects: {
    title: string;
    slug: string;
    summary: string;
    status: string;
    category: string;
    technologies: string[];
  }[];
  skills: { name: string; category?: string; context?: string }[];
  experience: { organization: string; role: string; kind: string; dateLabel?: string }[];
  certifications: { title: string; issuer: string; issuedLabel: string }[];
  education: { institution: string; level: string; field: string }[];
  notes: { title: string; slug: string; summary: string; tags: string[]; publishedAt?: string }[];
  now: { title: string; summary: string; category: string; status: string }[];
}

export function buildPortfolioExport(
  content: HomeContent,
  notes: NoteSummary[],
  nowEntries: NowEntry[],
  generatedAt: string,
): PortfolioExport {
  return {
    generatedAt,
    profile: {
      displayName: content.profile.displayName,
      fullName: content.profile.fullName,
      headline: content.profile.headline,
      summary: content.profile.summary,
      location: content.profile.location,
      email: content.profile.email,
      currentFocus: content.profile.currentFocus,
      links: content.profile.links.map((link) => ({
        label: link.label,
        url: link.href,
        kind: link.kind,
      })),
    },
    focusAreas: content.focusAreas.map((area) => ({
      title: area.title,
      description: area.description,
    })),
    projects: content.projects.map((project) => ({
      title: project.title,
      slug: project.slug,
      summary: project.summary,
      status: project.status,
      category: project.category,
      technologies: project.technologies,
    })),
    skills: content.skills.map((skill) => ({
      name: skill.name,
      category: skill.category,
      context: skill.context,
    })),
    experience: content.experience.map((item) => ({
      organization: item.organization,
      role: item.role,
      kind: item.kind,
      dateLabel: item.dateLabel,
    })),
    certifications: content.certifications.map((certificate) => ({
      title: certificate.title,
      issuer: certificate.issuer,
      issuedLabel: certificate.issuedLabel,
    })),
    education: content.education.map((item) => ({
      institution: item.institution,
      level: item.level,
      field: item.field,
    })),
    notes: notes.map((note) => ({
      title: note.title,
      slug: note.slug,
      summary: note.summary,
      tags: note.tags,
      publishedAt: note.publishedAt,
    })),
    now: nowEntries.map((entry) => ({
      title: entry.title,
      summary: entry.summary,
      category: entry.category,
      status: entry.status,
    })),
  };
}

export function renderPortfolioMarkdown(payload: PortfolioExport) {
  const lines: string[] = [];

  lines.push(`# ${payload.profile.displayName || payload.profile.fullName}`);
  lines.push("");
  lines.push(payload.profile.headline);
  lines.push("");
  lines.push(payload.profile.summary);
  lines.push("");

  if (payload.profile.links.length > 0) {
    lines.push("## Links");
    lines.push("");
    for (const link of payload.profile.links) {
      lines.push(`- [${link.label}](${link.url})`);
    }
    lines.push("");
  }

  if (payload.focusAreas.length > 0) {
    lines.push("## Focus areas");
    lines.push("");
    for (const area of payload.focusAreas) {
      lines.push(`### ${area.title}`);
      lines.push("");
      lines.push(area.description);
      lines.push("");
    }
  }

  if (payload.projects.length > 0) {
    lines.push("## Projects");
    lines.push("");
    for (const project of payload.projects) {
      lines.push(`### ${project.title}`);
      lines.push("");
      lines.push(project.summary);
      lines.push("");

      if (project.technologies.length > 0) {
        lines.push(`Technologies: ${project.technologies.join(", ")}`);
        lines.push("");
      }
    }
  }

  if (payload.skills.length > 0) {
    lines.push("## Skills");
    lines.push("");
    for (const skill of payload.skills) {
      lines.push(`- ${skill.name}${skill.category ? ` (${skill.category})` : ""}`);
    }
    lines.push("");
  }

  if (payload.experience.length > 0) {
    lines.push("## Experience");
    lines.push("");
    for (const item of payload.experience) {
      lines.push(`- **${item.role}** at ${item.organization}${item.dateLabel ? ` (${item.dateLabel})` : ""}`);
    }
    lines.push("");
  }

  if (payload.certifications.length > 0) {
    lines.push("## Certifications");
    lines.push("");
    for (const certificate of payload.certifications) {
      lines.push(`- ${certificate.title}${certificate.issuer ? ` — ${certificate.issuer}` : ""}`);
    }
    lines.push("");
  }

  if (payload.education.length > 0) {
    lines.push("## Education");
    lines.push("");
    for (const item of payload.education) {
      lines.push(`- ${item.institution}${item.level ? ` — ${item.level}` : ""}`);
    }
    lines.push("");
  }

  if (payload.notes.length > 0) {
    lines.push("## Notes");
    lines.push("");
    for (const note of payload.notes) {
      lines.push(`- [${note.title}](/notes/${note.slug})${note.summary ? ` — ${note.summary}` : ""}`);
    }
    lines.push("");
  }

  if (payload.now.length > 0) {
    lines.push("## Now");
    lines.push("");
    for (const entry of payload.now) {
      lines.push(`- **${entry.title}** — ${entry.summary}`);
    }
    lines.push("");
  }

  lines.push(`_Exported at ${payload.generatedAt}_`);
  lines.push("");

  return lines.join("\n");
}
