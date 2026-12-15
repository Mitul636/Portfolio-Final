import type { NoteDetail, ProjectDetail, PublicProfile } from "@/domain/content/types";

export interface JsonLd {
  "@context": "https://schema.org";
  "@type": string;
  [key: string]: unknown;
}

export function buildPersonSchema(profile: PublicProfile, siteUrl: string): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    name: profile.fullName || profile.displayName,
    jobTitle: profile.headline || undefined,
    description: profile.summary || undefined,
    url: siteUrl,
    email: profile.email || undefined,
    address: {
      "@type": "PostalAddress",
      addressLocality: profile.location || undefined,
    },
    sameAs: profile.links
      .filter((link) => link.kind === "github" || link.kind === "website")
      .map((link) => link.href),
  };
}

export function buildProjectSchema(project: ProjectDetail, siteUrl: string, authorName?: string): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: project.title,
    description: project.summary || undefined,
    url: `${siteUrl}/work/${project.slug}`,
    datePublished: project.startDateLabel || undefined,
    keywords: project.technologies.length > 0 ? project.technologies.join(", ") : undefined,
    ...(authorName
      ? {
          author: {
            "@type": "Person",
            name: authorName,
          },
        }
      : {}),
  };
}

export function buildNoteSchema(note: NoteDetail, siteUrl: string): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: note.title,
    description: note.summary || undefined,
    url: `${siteUrl}/notes/${note.slug}`,
    datePublished: note.publishedAt || undefined,
    keywords: note.tags.length > 0 ? note.tags.join(", ") : undefined,
  };
}
