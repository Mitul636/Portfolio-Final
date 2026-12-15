import type { Metadata } from "next";

import { TerminalConsole } from "@/components/public/terminal-console";
import type { TerminalContext } from "@/domain/terminal/commands";
import { buildPageMetadata } from "@/lib/seo";
import { getPublicHomeContent } from "@/server/repositories/public-content";

export const metadata: Metadata = buildPageMetadata({
  title: "Terminal",
  description: "A simulated terminal easter egg for the portfolio. No commands are executed.",
  path: "/terminal",
});

export default async function TerminalPage() {
  const { profile, projects, certifications, skills } = await getPublicHomeContent();

  const context: TerminalContext = {
    displayName: profile.displayName,
    fullName: profile.fullName,
    headline: profile.headline,
    location: profile.location,
    email: profile.email,
    currentFocus: profile.currentFocus,
    projectLines: projects.map((project) => `${project.title} — ${project.status.replace("_", " ")}`),
    skillLines: skills.map((skill) => skill.name),
    certificateLines: certifications.map((certificate) => certificate.title),
    resumePath: "/resume",
  };

  return (
    <div className="mx-auto max-w-[1440px] px-5 py-20 sm:px-8 sm:py-28 lg:px-12 lg:py-36">
      <p className="font-mono text-[0.68rem] uppercase tracking-[0.18em] text-accent">01 / Terminal</p>
      <h1 className="mt-7 max-w-5xl font-display text-6xl leading-[0.9] tracking-[-0.055em] sm:text-8xl lg:text-[8rem]">
        A shell that only pretends.
      </h1>
      <p className="mt-8 max-w-2xl text-lg leading-8 text-muted">
        A visual terminal for fun. Commands are matched against a fixed allowlist and answered with public CMS content.
        No shell, script, SQL, or server action is ever executed.
      </p>

      <div className="mt-14">
        <TerminalConsole context={context} />
      </div>
    </div>
  );
}
