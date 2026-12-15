import type { PublicProfile } from "@/domain/content/types";
import { ButtonLink } from "@/components/ui/button-link";
import { ArrowUpRightIcon } from "@/components/ui/icons";
import { pickLocalized } from "@/domain/i18n/localize";
import { getLocale } from "@/lib/locale";

export async function Hero({ profile }: { profile: PublicProfile }) {
  const locale = await getLocale();
  const headline = pickLocalized(profile.headline, profile.headlineBn, locale) ?? profile.headline;
  const summary = pickLocalized(profile.summary, profile.summaryBn, locale) ?? profile.summary;

  return (
    <section className="relative overflow-hidden border-b border-line">
      <div className="pointer-events-none absolute inset-0 opacity-40 [background-image:linear-gradient(var(--line)_1px,transparent_1px),linear-gradient(90deg,var(--line)_1px,transparent_1px)] [background-size:72px_72px] [mask-image:linear-gradient(to_bottom,black,transparent_88%)]" />
      <div className="pointer-events-none absolute right-[-10rem] top-[-12rem] h-[34rem] w-[34rem] rounded-full bg-accent/10 blur-[120px]" />

      <div className="relative mx-auto grid min-h-[calc(100svh-4.5rem)] max-w-[1440px] items-end gap-14 px-5 pb-14 pt-20 sm:px-8 sm:pb-20 lg:grid-cols-12 lg:px-12 lg:pt-28">
        <div className="lg:col-span-9">
          <div className="flex items-center gap-4">
            {profile.avatarUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={profile.avatarUrl}
                alt=""
                width={80}
                height={80}
                decoding="async"
                className="h-16 w-16 rounded-full border border-line object-cover sm:h-20 sm:w-20"
              />
            ) : null}
            <div className="flex items-center gap-3 font-mono text-[0.68rem] uppercase tracking-[0.18em] text-muted">
              <span className="h-2 w-2 rounded-full bg-accent" aria-hidden="true" />
              <span>Student developer</span>
              <span className="text-line">/</span>
              <span>{profile.location}</span>
            </div>
          </div>

          <h1 className="mt-8 max-w-6xl font-display text-[clamp(3.75rem,10vw,9.5rem)] leading-[0.82] tracking-[-0.065em]">
            <span className="block text-muted">Hi, I&apos;m</span>
            <span className="block text-accent">{profile.displayName}.</span>
          </h1>

          <div className="mt-10 grid gap-8 lg:grid-cols-2">
            <p className="max-w-xl font-display text-2xl leading-tight tracking-[-0.025em] text-foreground sm:text-3xl">
              {headline}
            </p>
            <p className="max-w-xl text-base leading-7 text-muted sm:text-lg">{summary}</p>
          </div>
        </div>

        <div className="flex flex-col gap-5 lg:col-span-3 lg:items-end lg:justify-end">
          <div className="flex flex-wrap gap-3 lg:justify-end">
            <ButtonLink href="/work">
              View projects
              <ArrowUpRightIcon className="h-4 w-4" />
            </ButtonLink>
            <ButtonLink href="/contact" variant="secondary">
              Contact me
            </ButtonLink>
          </div>
          <ButtonLink href="/resume" variant="ghost" className="justify-start px-0 lg:justify-end">
            Download current résumé
            <ArrowUpRightIcon className="h-4 w-4" />
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
