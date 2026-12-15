import type { Metadata } from "next";

import { ContactForm } from "@/components/public/contact-form";
import { GitHubIcon, MailIcon } from "@/components/ui/icons";
import { buildPageMetadata } from "@/lib/seo";
import { getPublicHomeContent } from "@/server/repositories/public-content";

export const metadata: Metadata = buildPageMetadata({
  title: "Contact",
  description: "Contact Mitul about software, AI, infrastructure, collaboration, or technical opportunities.",
  path: "/contact",
});

export default async function ContactPage() {
  const { profile } = await getPublicHomeContent();
  const githubLink = profile.links.find((link) => link.kind === "github");

  return (
    <div className="mx-auto max-w-[1440px] px-5 py-20 sm:px-8 sm:py-28 lg:px-12 lg:py-36">
      <p className="font-mono text-[0.68rem] uppercase tracking-[0.18em] text-accent">01 / Contact</p>
      <h1 className="mt-7 max-w-5xl font-display text-6xl leading-[0.9] tracking-[-0.055em] sm:text-8xl lg:text-[8rem]">
        Start a useful conversation.
      </h1>
      <p className="mt-8 max-w-2xl text-lg leading-8 text-muted">
        I welcome conversations about software development, AI applications, infrastructure, and collaboration.
      </p>

      <div className="mt-16 grid gap-5 md:grid-cols-2">
        <a
          href={`mailto:${profile.email}`}
          className="group rounded-[1.5rem] border border-line bg-surface p-7 transition-colors hover:border-accent sm:p-9"
        >
          <MailIcon className="h-6 w-6 text-accent" />
          <p className="mt-12 font-mono text-[0.65rem] uppercase tracking-[0.16em] text-muted">Email</p>
          <p className="mt-3 break-all font-display text-2xl tracking-[-0.03em] transition-colors group-hover:text-accent sm:text-3xl">
            {profile.email}
          </p>
        </a>
        {githubLink ? (
          <a
            href={githubLink.href}
            target="_blank"
            rel="noreferrer"
            className="group rounded-[1.5rem] border border-line bg-surface p-7 transition-colors hover:border-accent sm:p-9"
          >
            <GitHubIcon className="h-6 w-6 text-accent" />
            <p className="mt-12 font-mono text-[0.65rem] uppercase tracking-[0.16em] text-muted">GitHub</p>
            <p className="mt-3 break-all font-display text-2xl tracking-[-0.03em] transition-colors group-hover:text-accent sm:text-3xl">
              {githubLink.href.replace("https://", "")}
            </p>
          </a>
        ) : null}
      </div>

      <section className="mt-16 rounded-[1.5rem] border border-line bg-surface p-6 sm:p-9">
        <h2 className="font-display text-3xl tracking-[-0.035em]">Send a message</h2>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-muted">
          Messages are validated, spam-protected, and stored in the private admin inbox.
        </p>
        <ContactForm turnstileSiteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY} />
        <p className="mt-5 text-xs leading-5 text-muted">
          Your details are used only to respond to this request. Submitted messages are not sold or used for unrelated newsletters.
        </p>
      </section>
    </div>
  );
}
