import { describe, expect, it } from "vitest";

import { cmsModuleConfigs } from "@/domain/cms/modules";

describe("CMS module configuration", () => {
  it("covers every required content area", () => {
    const slugs = new Set(cmsModuleConfigs.map((moduleConfig) => moduleConfig.slug));

    expect(slugs).toEqual(
      new Set([
        "profile",
        "focus-areas",
        "links",
        "projects",
        "project-media",
        "project-features",
        "project-links",
        "project-changelog",
        "skills",
        "skill-categories",
        "project-categories",
        "experience",
        "organizations",
        "education",
        "certifications",
        "achievements",
        "now",
        "notes",
        "media",
        "resume",
        "messages",
        "settings",
      ]),
    );
  });

  it("uses unique database tables and field names", () => {
    const tables = cmsModuleConfigs.map((moduleConfig) => moduleConfig.table);
    expect(new Set(tables).size).toBe(tables.length);

    for (const moduleConfig of cmsModuleConfigs) {
      const fieldNames = moduleConfig.fields.map((fieldDefinition) => fieldDefinition.name);
      expect(new Set(fieldNames).size).toBe(fieldNames.length);
    }
  });

  it("separates project stage from publication state", () => {
    const projects = cmsModuleConfigs.find((moduleConfig) => moduleConfig.slug === "projects");
    const projectFields = new Set(projects?.fields.map((fieldDefinition) => fieldDefinition.name));

    expect(projectFields.has("status")).toBe(true);
    expect(projectFields.has("publication_status")).toBe(false);
    expect(projects?.publicationField).toBe("publication_status");
  });
});
