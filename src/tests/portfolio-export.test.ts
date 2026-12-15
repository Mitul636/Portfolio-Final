import { describe, expect, it } from "vitest";

import { buildPortfolioExport, renderPortfolioMarkdown } from "@/domain/export/portfolio-export";
import type { HomeContent } from "@/domain/content/types";

const content: HomeContent = {
  profile: {
    displayName: "Mitul",
    fullName: "Md. Musaddique Alam Khandaker",
    headline: "Student developer",
    summary: "Learning by building.",
    location: "Dhaka, Bangladesh",
    email: "mitul@example.com",
    currentFocus: "AI applications",
    links: [{ id: "github", label: "GitHub", href: "https://github.com/Mitul636", kind: "github", isPublic: true }],
  },
  projects: [
    {
      id: "vm-panel",
      title: "VM Panel",
      slug: "vm-panel",
      summary: "Multi-node virtual machine panel.",
      status: "in_progress",
      category: "Infrastructure",
      technologies: ["Linux"],
      isFeatured: true,
      publicationStatus: "published",
    },
  ],
  featuredProjects: [],
  focusAreas: [{ id: "ai", index: "01", title: "AI applications", description: "Practical AI work.", details: [] }],
  experience: [],
  certifications: [],
  education: [],
  skills: [{ id: "linux", name: "Linux", category: "Infrastructure" }],
  hasPublicResume: false,
  resumeVariants: [],
};

describe("portfolio export", () => {
  it("exports published content as structured data", () => {
    const payload = buildPortfolioExport(content, [], [], "2026-01-01T00:00:00.000Z");

    expect(payload.profile.displayName).toBe("Mitul");
    expect(payload.projects).toHaveLength(1);
    expect(payload.skills[0].name).toBe("Linux");
  });

  it("renders a portable markdown document", () => {
    const payload = buildPortfolioExport(content, [], [], "2026-01-01T00:00:00.000Z");
    const markdown = renderPortfolioMarkdown(payload);

    expect(markdown).toContain("# Mitul");
    expect(markdown).toContain("## Projects");
    expect(markdown).toContain("### VM Panel");
    expect(markdown).toContain("## Skills");
  });
});
