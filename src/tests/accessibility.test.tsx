// @vitest-environment happy-dom

import axe from "axe-core";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({
  usePathname: () => "/",
  useRouter: () => ({ refresh: () => undefined, push: () => undefined }),
}));

vi.mock("@/server/actions/contact", () => ({
  submitContactMessage: async () => ({ success: "", error: "" }),
}));

const { ContactForm } = await import("@/components/public/contact-form");
const { LocaleSwitcher } = await import("@/components/public/locale-switcher");
const { NoteBody } = await import("@/components/public/note-body");
const { SiteFooter } = await import("@/components/public/site-footer");
const { SiteHeader } = await import("@/components/public/site-header");
const { TerminalConsole } = await import("@/components/public/terminal-console");
const { ThemeToggle } = await import("@/components/public/theme-toggle");
const { WorkArchive } = await import("@/components/public/work-archive");
const { default: NotFound } = await import("@/app/not-found");

const profile = {
  displayName: "Mitul",
  fullName: "Mitul Hasan",
  headline: "Student developer building across software, AI and infrastructure.",
  summary: "Summary",
  location: "Dhaka, Bangladesh",
  email: "hello@example.com",
  currentFocus: "Building resilient developer tooling.",
  links: [
    {
      id: "link-1",
      label: "GitHub",
      href: "https://github.com/example",
      kind: "github" as const,
      isPublic: true,
    },
    {
      id: "link-2",
      label: "Email",
      href: "mailto:hello@example.com",
      kind: "email" as const,
      isPublic: true,
    },
  ],
};

const projects = [
  {
    id: "project-1",
    title: "Portfolio CMS",
    slug: "portfolio-cms",
    summary: "A database driven portfolio with a private admin area.",
    status: "completed" as const,
    category: "Web",
    technologies: ["Next.js", "Postgres"],
    isFeatured: true,
    publicationStatus: "published" as const,
  },
  {
    id: "project-2",
    title: "RAG Pipeline",
    slug: "rag-pipeline",
    summary: "A retrieval augmented generation service for study notes.",
    status: "in_progress" as const,
    category: "AI",
    technologies: ["Python"],
    isFeatured: false,
    publicationStatus: "published" as const,
  },
];

const terminalContext = {
  displayName: "Mitul",
  fullName: "Mitul Hasan",
  headline: "Student developer",
  currentFocus: "Developer tooling",
  location: "Dhaka, Bangladesh",
  email: "hello@example.com",
  resumePath: "/resume",
  projectLines: ["Portfolio CMS", "RAG Pipeline"],
  skillLines: ["TypeScript", "Postgres"],
  certificateLines: ["AWS Cloud Practitioner"],
};

async function audit(element: React.ReactElement) {
  document.documentElement.setAttribute("lang", "en");
  document.title = "Mitul";
  document.body.innerHTML = renderToStaticMarkup(element);

  const results = await axe.run(document, {
    rules: {
      region: { enabled: false },
      "color-contrast": { enabled: false },
      "page-has-heading-one": { enabled: false },
      bypass: { enabled: false },
      "landmark-one-main": { enabled: false },
    },
  });

  return results.violations.map((violation) => ({
    id: violation.id,
    impact: violation.impact,
    nodes: violation.nodes.map((node) => node.target.join(" ")),
  }));
}

describe("accessibility", () => {
  it("has no violations in the site header", async () => {
    expect(await audit(<SiteHeader brandName="Mitul" locale="en" theme="dark" />)).toEqual([]);
  });

  it("has no violations in the site footer", async () => {
    expect(await audit(<SiteFooter profile={profile} locale="en" />)).toEqual([]);
  });

  it("has no violations in the work archive filters and project list", async () => {
    expect(await audit(<WorkArchive projects={projects} />)).toEqual([]);
  });

  it("has no violations in the terminal console", async () => {
    expect(await audit(<TerminalConsole context={terminalContext} />)).toEqual([]);
  });

  it("has no violations in the contact form", async () => {
    expect(await audit(<ContactForm />)).toEqual([]);
  });

  it("has no violations in the note body renderer", async () => {
    expect(
      await audit(
        <NoteBody body={"## Heading\n\nParagraph text.\n\n- first item\n- second item\n\n```\ncode\n```"} />,
      ),
    ).toEqual([]);
  });

  it("has no violations in the not found page", async () => {
    expect(await audit(<NotFound />)).toEqual([]);
  });

  it("gives every public control an accessible name", async () => {
    document.body.innerHTML = renderToStaticMarkup(
      <div>
        <LocaleSwitcher locale="en" />
        <ThemeToggle initialTheme="dark" />
      </div>,
    );

    const unnamed = Array.from(document.querySelectorAll("button, a, input, select, textarea")).filter(
      (element) => {
        const label = element.getAttribute("aria-label");
        const text = element.textContent?.trim();
        const labelledBy = element.getAttribute("aria-labelledby");
        const associatedLabel = element.id
          ? document.querySelector(`label[for="${element.id}"]`)?.textContent?.trim()
          : undefined;

        return !label && !text && !labelledBy && !associatedLabel;
      },
    );

    expect(unnamed.map((element) => element.outerHTML)).toEqual([]);
  });
});
