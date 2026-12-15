import { readFileSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { isTheme, themeBootstrapScript, themeCookieName } from "@/domain/theme/strings";

const root = process.cwd();

function readSource(relativePath: string) {
  return readFileSync(path.join(root, relativePath), "utf8");
}

describe("theme initialization", () => {
  it("keeps the bootstrap script free of root element mutations", () => {
    expect(themeBootstrapScript).not.toContain("documentElement");
    expect(themeBootstrapScript).not.toContain("dataset");
    expect(themeBootstrapScript).not.toContain("setAttribute");
    expect(themeBootstrapScript).toContain("document.cookie");
    expect(themeBootstrapScript).toContain("localStorage");
  });

  it("recognises only the supported theme values", () => {
    expect(isTheme("light")).toBe(true);
    expect(isTheme("dark")).toBe(true);
    expect(isTheme("blue")).toBe(false);
    expect(isTheme(undefined)).toBe(false);
  });

  it("renders the theme and scroll behaviour attributes on the root element", () => {
    const layout = readSource("src/app/layout.tsx");

    expect(layout).toContain("data-theme={theme}");
    expect(layout).toContain('data-scroll-behavior="smooth"');
    expect(layout).not.toContain("document.documentElement");
    expect(layout).not.toContain("suppressHydrationWarning");
  });

  it("lets the server read the theme from the same cookie the client writes", () => {
    const toggle = readSource("src/components/public/theme-toggle.tsx");
    const theme = readSource("src/lib/theme.ts");

    expect(themeCookieName).toBe("portfolio-theme");
    expect(toggle).toContain("themeCookieName");
    expect(toggle).toContain("`${themeCookieName}=${theme}; path=/; max-age=31536000; samesite=lax");
    expect(theme).toContain("themeCookieName");
  });

  it("keeps smooth scrolling in the stylesheet with the reduced motion override", () => {
    const globalsCss = readSource("src/app/globals.css");

    expect(globalsCss).toContain("scroll-behavior: smooth");
    expect(globalsCss).toContain("scroll-behavior: auto !important");
  });
});
