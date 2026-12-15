// @vitest-environment happy-dom

import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import { getCmsModuleConfig } from "@/domain/cms/modules";
import type { CmsModuleConfig } from "@/domain/cms/types";
import type { CmsRecord } from "@/server/repositories/cms";

vi.mock("@/server/actions/cms", () => ({
  saveCmsRecord: async () => ({ success: "Saved" }),
  archiveCmsRecord: async () => undefined,
  deleteCmsRecord: async () => undefined,
  reorderCmsRecords: async () => undefined,
  restoreCmsRecord: async () => undefined,
  setCmsPublication: async () => undefined,
  setContentReview: async () => undefined,
}));

const { CmsModuleManager } = await import("@/components/admin/cms/cms-module-manager");

const moduleConfig: CmsModuleConfig = {
  slug: "projects",
  label: "Projects",
  table: "projects",
  titleField: "title",
  description: "Projects shown on the public work archive.",
  publicationField: "publication_status",
  fields: [
    { name: "title", label: "Title", type: "text", required: true },
    { name: "summary", label: "Summary", type: "textarea" },
  ],
};

const records = [
  {
    id: "record-1",
    title: "First project",
    summary: "First summary",
    publication_status: "draft",
  },
  {
    id: "record-2",
    title: "Second project",
    summary: "Second summary",
    publication_status: "draft",
  },
];

const mountedRoots: Root[] = [];

beforeAll(() => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

  if (typeof window.matchMedia !== "function") {
    window.matchMedia = ((query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: () => undefined,
      removeListener: () => undefined,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
      dispatchEvent: () => false,
    })) as unknown as typeof window.matchMedia;
  }

  if (typeof Element.prototype.scrollIntoView !== "function") {
    Element.prototype.scrollIntoView = () => undefined;
  }
});

afterEach(async () => {
  while (mountedRoots.length > 0) {
    const root = mountedRoots.pop();

    if (root) {
      await act(async () => {
        root.unmount();
      });
    }
  }

  document.body.innerHTML = "";
});

async function renderManager(
  module: CmsModuleConfig = moduleConfig,
  moduleRecords: CmsRecord[] = records,
) {
  const container = document.createElement("div");
  document.body.appendChild(container);
  const root = createRoot(container);
  mountedRoots.push(root);

  await act(async () => {
    root.render(
      <CmsModuleManager
        module={module}
        records={moduleRecords}
        relationOptions={{}}
        linkedRelations={{}}
        reviewedRecordIds={[]}
      />,
    );
  });

  return container;
}

function getEditButtons(container: HTMLElement) {
  return Array.from(container.querySelectorAll("button")).filter(
    (button) => button.textContent?.trim() === "Edit",
  );
}

describe("CMS record editing", () => {
  it("keeps the editor closed until a record is selected", async () => {
    const container = await renderManager();

    expect(container.querySelector("#editor-heading")).toBeNull();
    expect(getEditButtons(container)).toHaveLength(2);
  });

  it("opens the editor for a non-singleton module when Edit is clicked", async () => {
    const container = await renderManager();

    await act(async () => {
      getEditButtons(container)[0]?.click();
    });

    const heading = container.querySelector("#editor-heading");
    const titleInput = container.querySelector<HTMLInputElement>('input[name="title"]');

    expect(heading).not.toBeNull();
    expect(heading?.textContent).toContain("First project");
    expect(titleInput?.value).toBe("First project");
  });

  it("reloads the form values when another record is selected", async () => {
    const container = await renderManager();

    await act(async () => {
      getEditButtons(container)[0]?.click();
    });

    await act(async () => {
      const titleInput = container.querySelector<HTMLInputElement>('input[name="title"]');

      if (titleInput) {
        titleInput.value = "Unsaved edit";
        titleInput.dispatchEvent(new Event("input", { bubbles: true }));
      }
    });

    await act(async () => {
      getEditButtons(container)[1]?.click();
    });

    const titleInput = container.querySelector<HTMLInputElement>('input[name="title"]');

    expect(titleInput?.value).toBe("Second project");
  });

  it("offers the draft action for modules with a publication status", async () => {
    const container = await renderManager();

    await act(async () => {
      getEditButtons(container)[0]?.click();
    });

    const buttonLabels = Array.from(container.querySelectorAll("button")).map((button) =>
      button.textContent?.trim(),
    );

    expect(buttonLabels).toContain("Save as draft");
    expect(buttonLabels).toContain("Save changes");
  });

  it("keeps the now categories aligned with the database default", () => {
    const nowModule = getCmsModuleConfig("now");
    const categoryField = nowModule?.fields.find((field) => field.name === "category");

    expect(categoryField?.options?.map((option) => option.value)).toContain("focus");
  });

  it("renders the avatar controls for the profile module", async () => {
    const profileModule = getCmsModuleConfig("profile");
    const container = await renderManager(profileModule, [
      {
        id: "profile-1",
        display_name: "Mitul",
        full_name: "Mitul Hasan",
        avatar_media_id: null,
        avatar_url: null,
        is_published: true,
      },
    ]);

    const labels = Array.from(container.querySelectorAll("label")).map((label) =>
      label.textContent?.trim(),
    );

    expect(labels.join(" | ")).toContain("Upload a new image");
    expect(labels.join(" | ")).toContain("Use an existing public image");
    expect(labels.join(" | ")).toContain("Or link an image URL");
    expect(container.querySelector('input[type="file"]')).not.toBeNull();
    expect(container.querySelector('select[name="media_id"]')).not.toBeNull();
    expect(container.querySelector('input[name="avatar_url"]')).not.toBeNull();
  });
});
