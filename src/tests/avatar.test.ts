import { describe, expect, it } from "vitest";

import { isAllowedAvatarHost, isValidAvatarUrl, normalizeAvatarUrl } from "@/domain/avatar/strings";
import { getCmsModuleConfig } from "@/domain/cms/modules";

describe("avatar links", () => {
  it("accepts same-origin paths and supabase hosts", () => {
    expect(normalizeAvatarUrl("/avatar.png")).toBe("/avatar.png");
    expect(normalizeAvatarUrl("https://project.supabase.co/storage/v1/object/public/avatars/a.png")).toBe(
      "https://project.supabase.co/storage/v1/object/public/avatars/a.png",
    );
    expect(normalizeAvatarUrl("https://project.supabase.in/storage/v1/object/public/avatars/a.png")).toContain(
      "supabase.in",
    );
  });

  it("rejects insecure, unrelated, and malformed links", () => {
    expect(normalizeAvatarUrl("http://project.supabase.co/a.png")).toBeNull();
    expect(normalizeAvatarUrl("https://example.com/a.png")).toBeNull();
    expect(normalizeAvatarUrl("javascript:alert(1)")).toBeNull();
    expect(normalizeAvatarUrl("//example.com/a.png")).toBeNull();
    expect(normalizeAvatarUrl("not a url")).toBeNull();
    expect(normalizeAvatarUrl("")).toBeNull();
    expect(isValidAvatarUrl("https://example.com/a.png")).toBe(false);
  });

  it("rejects links that exceed the maximum length", () => {
    expect(normalizeAvatarUrl(`https://project.supabase.co/${"a".repeat(600)}`)).toBeNull();
  });

  it("matches supabase hosts without matching lookalike domains", () => {
    expect(isAllowedAvatarHost("project.supabase.co")).toBe(true);
    expect(isAllowedAvatarHost("supabase.co")).toBe(true);
    expect(isAllowedAvatarHost("project.supabase.co.evil.com")).toBe(false);
    expect(isAllowedAvatarHost("notsupabase.co")).toBe(false);
  });
});

describe("avatar module configuration", () => {
  it("exposes the profile avatar as a dedicated field backed by public images", () => {
    const profileModule = getCmsModuleConfig("profile");
    const avatarField = profileModule?.fields.find((field) => field.name === "avatar_media_id");

    expect(avatarField?.type).toBe("avatar");
    expect(avatarField?.relation?.table).toBe("media");
    expect(avatarField?.relation?.filters).toEqual([
      { column: "mime_type", operator: "like", value: "image/%" },
      { column: "is_public", operator: "eq", value: "true" },
    ]);
    expect(avatarField?.relation?.preview).toEqual({
      bucketField: "bucket",
      pathField: "storage_path",
    });
  });
});
