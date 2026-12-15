import type { Metadata } from "next";

import { ButtonLink } from "@/components/ui/button-link";
import { getUiStrings } from "@/domain/i18n/strings";
import { getPublicSupabaseEnv } from "@/lib/env";
import { getLocale } from "@/lib/locale";
import { buildPageMetadata } from "@/lib/seo";
import { getPublicHomeContent } from "@/server/repositories/public-content";

export const metadata: Metadata = buildPageMetadata({
  title: "Résumé",
  description: "Download the current published résumé for Mitul.",
  path: "/resume",
});

function getDownloadUrl(bucket: string, storagePath: string, baseUrl: string) {
  return `${baseUrl}/storage/v1/object/public/${bucket}/${storagePath
    .split("/")
    .map(encodeURIComponent)
    .join("/")}`;
}

export default async function ResumePage() {
  const locale = await getLocale();
  const strings = getUiStrings(locale);
  const { profile, hasPublicResume, publicResume, resumeVariants } = await getPublicHomeContent();
  const publicEnv = getPublicSupabaseEnv();
  const variants = resumeVariants.length > 0 ? resumeVariants : publicResume ? [publicResume] : [];

  return (
    <div className="mx-auto max-w-3xl px-5 py-24 sm:px-8 sm:py-32 lg:py-40">
      <p className="font-mono text-[0.68rem] uppercase tracking-[0.18em] text-accent">Current résumé</p>
      <h1 className="mt-7 font-display text-6xl leading-[0.9] tracking-[-0.055em] sm:text-8xl">
        Résumé download
      </h1>

      <div className="mt-10 rounded-[1.5rem] border border-line bg-surface p-7 sm:p-9">
        {hasPublicResume && publicEnv ? (
          <div>
            <p className="text-lg text-muted">
              Download the current {publicResume?.versionLabel} résumé.
            </p>

            {variants.length > 1 ? (
              <ul className="mt-8 grid gap-4">
                {variants.map((variant) => (
                  <li
                    key={variant.id}
                    className="flex flex-col gap-3 rounded-2xl border border-line p-5 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div>
                      <p className="font-display text-lg tracking-[-0.02em]">
                        {variant.variantLabel ?? variant.versionLabel}
                      </p>
                      <p className="mt-1 font-mono text-[0.58rem] uppercase tracking-[0.14em] text-muted">
                        {variant.variant ?? "general"} · {variant.versionLabel}
                      </p>
                    </div>
                    <a
                      href={getDownloadUrl(
                        variant.bucket,
                        variant.storagePath,
                        publicEnv.NEXT_PUBLIC_SUPABASE_URL,
                      )}
                      download={variant.fileName}
                      className="inline-flex min-h-11 items-center justify-center rounded-full border border-line px-5 text-sm font-semibold transition-colors hover:border-accent hover:text-accent"
                    >
                      Download PDF
                    </a>
                  </li>
                ))}
              </ul>
            ) : (
              <a
                href={getDownloadUrl(
                  publicResume!.bucket,
                  publicResume!.storagePath,
                  publicEnv.NEXT_PUBLIC_SUPABASE_URL,
                )}
                download={publicResume?.fileName}
                className="mt-7 inline-flex min-h-11 items-center justify-center rounded-full bg-accent px-5 text-sm font-semibold text-background transition-colors hover:bg-foreground"
              >
                {strings.actions.downloadResume}
              </a>
            )}
          </div>
        ) : (
          <>
            <p className="text-lg leading-8 text-muted">
              No résumé file has been published yet. The owner can upload and publish the current PDF from the admin
              dashboard without changing the site.
            </p>
            <ButtonLink href={`mailto:${profile.email}`} className="mt-7">
              Request a résumé by email
            </ButtonLink>
          </>
        )}
      </div>
    </div>
  );
}
