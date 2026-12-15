import { ButtonLink } from "@/components/ui/button-link";
import { ArrowUpRightIcon, MailIcon } from "@/components/ui/icons";
import type { PublicProfile } from "@/domain/content/types";

export function ContactCallout({ profile }: { profile: PublicProfile }) {
  return (
    <section className="border-t border-line bg-accent text-background">
      <div className="mx-auto grid max-w-[1440px] gap-12 px-5 py-20 sm:px-8 sm:py-28 lg:grid-cols-12 lg:px-12 lg:py-36">
        <div className="lg:col-span-8">
          <p className="font-mono text-[0.68rem] uppercase tracking-[0.18em] opacity-70">
            06 / Contact
          </p>
          <h2 className="mt-6 max-w-5xl font-display text-5xl leading-[0.94] tracking-[-0.05em] sm:text-7xl lg:text-8xl">
            Have a project, collaboration, or technical opportunity in mind?
          </h2>
        </div>
        <div className="flex flex-col items-start justify-end gap-5 lg:col-span-4 lg:items-end">
          <p className="max-w-md text-base leading-7 opacity-75 lg:text-right">
            I&apos;m open to conversations about practical software, AI experiments, and infrastructure work.
          </p>
          <div className="flex flex-wrap gap-3 lg:justify-end">
            <ButtonLink
              href={`mailto:${profile.email}`}
              className="bg-background text-foreground hover:bg-white"
            >
              <MailIcon className="h-4 w-4" />
              {profile.email}
            </ButtonLink>
            <ButtonLink
              href="/contact"
              variant="secondary"
              className="border-background/30 text-background hover:border-background hover:text-background"
            >
              Contact page
              <ArrowUpRightIcon className="h-4 w-4" />
            </ButtonLink>
          </div>
        </div>
      </div>
    </section>
  );
}
