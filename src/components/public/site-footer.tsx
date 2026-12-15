import Link from "next/link";

import { ArrowUpRightIcon, GitHubIcon, MailIcon } from "@/components/ui/icons";
import type { PublicProfile } from "@/domain/content/types";
import { getUiStrings, type Locale } from "@/domain/i18n/strings";

export function SiteFooter({ profile, locale }: { profile: PublicProfile; locale: Locale }) {
  const year = new Date().getUTCFullYear();
  const strings = getUiStrings(locale);

  return (
    <footer className="border-t border-line bg-surface">
      <div className="mx-auto grid max-w-[1440px] gap-12 px-5 py-14 sm:px-8 md:grid-cols-2 lg:grid-cols-[1.4fr_0.8fr_0.8fr] lg:px-12 lg:py-20">
        <div>
          <p className="font-mono text-[0.68rem] uppercase tracking-[0.18em] text-accent">
            Available for collaboration
          </p>
          <p className="mt-5 max-w-xl font-display text-3xl leading-tight tracking-tight sm:text-4xl">
            Let&apos;s build something useful, thoughtful, and technically sound.
          </p>
        </div>

        <div>
          <p className="font-mono text-[0.68rem] uppercase tracking-[0.18em] text-muted">Navigate</p>
          <div className="mt-5 flex flex-col items-start gap-3">
            {[
              [strings.navigation.work, "/work"],
              [strings.navigation.about, "/about"],
              [strings.navigation.now, "/now"],
              [strings.navigation.notes, "/notes"],
              [strings.navigation.experience, "/experience"],
              [strings.navigation.certificates, "/certifications"],
              [strings.navigation.contact, "/contact"],
              [strings.navigation.search, "/search"],
              [strings.navigation.timeline, "/timeline"],
              ["Terminal", "/terminal"],
              ["Privacy", "/privacy"],
              ["RSS", "/feed.xml"],
            ].map(([label, href]) => (
              <Link key={href} href={href} className="text-sm text-foreground transition-colors hover:text-accent">
                {label}
              </Link>
            ))}
          </div>
        </div>

        <div>
          <p className="font-mono text-[0.68rem] uppercase tracking-[0.18em] text-muted">Elsewhere</p>
          <div className="mt-5 flex flex-col items-start gap-3">
            {profile.links
              .filter((link) => link.kind === "github" || link.kind === "email")
              .map((link) => (
                <a
                  key={link.id}
                  href={link.href}
                  target={link.kind === "email" ? undefined : "_blank"}
                  rel={link.kind === "email" ? undefined : "noreferrer"}
                  className="inline-flex items-center gap-2 text-sm text-foreground transition-colors hover:text-accent"
                >
                  {link.kind === "github" ? <GitHubIcon className="h-4 w-4" /> : <MailIcon className="h-4 w-4" />}
                  {link.label}
                  {link.kind !== "email" && <ArrowUpRightIcon className="h-3.5 w-3.5" />}
                </a>
              ))}
          </div>
        </div>
      </div>

      <div className="mx-auto flex max-w-[1440px] flex-col gap-3 border-t border-line px-5 py-6 font-mono text-[0.65rem] uppercase tracking-[0.12em] text-muted sm:flex-row sm:items-center sm:justify-between sm:px-8 lg:px-12">
        <p>
          © {year} {profile.fullName}
        </p>
        <p>{profile.location}</p>
      </div>
    </footer>
  );
}
