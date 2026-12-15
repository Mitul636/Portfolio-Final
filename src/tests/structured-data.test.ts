import { describe, expect, it } from "vitest";

import { buildNoteSchema, buildPersonSchema, buildProjectSchema } from "@/domain/seo/structured-data";
import type { NoteDetail, ProjectDetail, PublicProfile } from "@/domain/content/types";

const profile: PublicProfile = {
  displayName: "Mitul",
  fullName: "Md. Musaddique Alam Khandaker",
  headline: "Student developer",
  summary: "Learning by building.",
  location: "Dhaka, Bangladesh",
  email: "mitul@example.com",
  currentFocus: "AI applications",
  links: [{ id: "github", label: "GitHub", href: "https://github.com/Mitul636", kind: "github", isPublic: true }],
};

const project: ProjectDetail = {
  id: "vm-panel",
  title: "VM Panel",
  slug: "vm-panel",
  summary: "Multi-node virtual machine panel.",
  status: "in_progress",
  category: "Infrastructure",
  technologies: ["Linux"],
  isFeatured: true,
  publicationStatus: "published",
  features: [],
  links: [],
  gallery: [],
  relatedProjects: [],
};

const note: NoteDetail = {
  id: "note-1",
  title: "First note",
  slug: "first-note",
  summary: "A short note.",
  body: "Body text.",
  tags: ["linux"],
  publishedAt: "2026-01-01T00:00:00.000Z",
};

describe("structured data", () => {
  it("builds a Person schema with public links only", () => {
    const schema = buildPersonSchema(profile, "https://example.com");

    expect(schema["@type"]).toBe("Person");
    expect(schema.sameAs).toEqual(["https://github.com/Mitul636"]);
  });

  it("builds a CreativeWork schema for a project", () => {
    const schema = buildProjectSchema(project, "https://example.com", "Mitul");

    expect(schema["@type"]).toBe("CreativeWork");
    expect(schema.url).toBe("https://example.com/work/vm-panel");
    expect(schema.keywords).toBe("Linux");
  });

  it("builds an Article schema for a note", () => {
    const schema = buildNoteSchema(note, "https://example.com");

    expect(schema["@type"]).toBe("Article");
    expect(schema.url).toBe("https://example.com/notes/first-note");
  });
});
