import { describe, expect, it } from "vitest";

import { pickLocalized } from "@/domain/i18n/localize";
import { getUiStrings, isLocale } from "@/domain/i18n/strings";

describe("localization helpers", () => {
  it("prefers Bangla content when the locale is Bangla", () => {
    expect(pickLocalized("Hello", "হ্যালো", "bn")).toBe("হ্যালো");
  });

  it("falls back to English when Bangla content is missing", () => {
    expect(pickLocalized("Hello", undefined, "bn")).toBe("Hello");
    expect(pickLocalized("Hello", "   ", "bn")).toBe("Hello");
  });

  it("uses English content for the English locale", () => {
    expect(pickLocalized("Hello", "হ্যালো", "en")).toBe("Hello");
  });

  it("provides translations for every supported locale", () => {
    expect(isLocale("bn")).toBe(true);
    expect(isLocale("fr")).toBe(false);
    expect(getUiStrings("bn").navigation.work).not.toBe(getUiStrings("en").navigation.work);
  });
});
