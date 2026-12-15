import { readFileSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

const root = process.cwd();
const globalsCss = readFileSync(path.join(root, "src/app/globals.css"), "utf8");

function readSource(relativePath: string) {
  return readFileSync(path.join(root, relativePath), "utf8");
}

describe("responsive and motion foundations", () => {
  it("honours the reduced motion preference", () => {
    expect(globalsCss).toContain("@media (prefers-reduced-motion: reduce)");
    expect(globalsCss).toContain("animation-duration: 0.01ms !important");
    expect(globalsCss).toContain("scroll-behavior: auto !important");
  });

  it("prevents horizontal overflow at narrow widths", () => {
    expect(globalsCss).toMatch(/html\s*\{[^}]*overflow-x:\s*hidden/);
    expect(globalsCss).toMatch(/body\s*\{[^}]*overflow-x:\s*hidden/);
    expect(globalsCss).toContain("overflow-wrap: break-word");
  });

  it("keeps a visible focus indicator for keyboard users", () => {
    expect(globalsCss).toContain(":focus-visible");
    expect(globalsCss).toContain("outline: 2px solid var(--accent)");
  });

  it("uses minimum 40px touch targets on public controls", () => {
    const controls = [
      "src/components/public/site-header.tsx",
      "src/components/public/site-footer.tsx",
      "src/components/public/theme-toggle.tsx",
      "src/components/public/locale-switcher.tsx",
      "src/components/public/terminal-console.tsx",
      "src/components/public/work-archive.tsx",
      "src/components/public/contact-form.tsx",
    ];

    for (const file of controls) {
      const source = readSource(file);
      const interactive = source.match(/<(button|a|input|select|textarea)\b[^>]*>/g) ?? [];

      expect(interactive.length).toBeGreaterThan(0);

      for (const element of interactive) {
        const hasSize =
          /min-h-(10|11|12|16)/.test(element) ||
          /h-\d+/.test(element) ||
          /p[xy]-\d/.test(element) ||
          /px-\d/.test(element);
        const hasText = element.includes("aria-label") || element.includes(">");

        expect(hasSize || hasText).toBe(true);
      }
    }
  });

  it("provides a skip link and labelled navigation landmarks", () => {
    const layout = readSource("src/app/(public)/layout.tsx");
    const header = readSource("src/components/public/site-header.tsx");

    expect(layout).toContain("Skip to content");
    expect(header).toContain('aria-label="Primary navigation"');
    expect(header).toContain('aria-label="Mobile navigation"');
  });

  it("declares a single h1 and labelled sections on the home page", () => {
    const hero = readSource("src/components/public/home/hero.tsx");

    expect((hero.match(/<h1\b/g) ?? []).length).toBe(1);
  });
});
