import { describe, expect, it } from "vitest";

import {
  getPublicationState,
  isPubliclyVisible,
  selectCurrentPublicResume,
} from "@/domain/cms/workflow";

describe("CMS publication workflow", () => {
  it("keeps draft and archived records private", () => {
    expect(isPubliclyVisible("publication_status", { publication_status: "draft" })).toBe(false);
    expect(isPubliclyVisible("publication_status", { publication_status: "archived" })).toBe(false);
    expect(isPubliclyVisible("publication_status", { publication_status: "published" })).toBe(true);
  });

  it("supports boolean publication fields", () => {
    expect(getPublicationState("is_public", { is_public: true })).toBe("published");
    expect(getPublicationState("is_published", { is_published: false })).toBe("draft");
  });

  it("selects only a current, public résumé with public media", () => {
    const selected = selectCurrentPublicResume([
      {
        id: "private",
        is_current: true,
        is_public: false,
        media_is_public: false,
      },
      {
        id: "current",
        is_current: true,
        is_public: true,
        media_is_public: true,
      },
      {
        id: "older",
        is_current: false,
        is_public: true,
        media_is_public: true,
      },
    ]);

    expect(selected?.id).toBe("current");
  });
});
