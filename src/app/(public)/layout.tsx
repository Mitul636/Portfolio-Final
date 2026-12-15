import type { Metadata } from "next";

import { Analytics } from "@/components/public/analytics";
import { SiteFooter } from "@/components/public/site-footer";
import { SiteHeader } from "@/components/public/site-header";
import { CursorAura } from "@/components/ui/cursor-aura";
import { getLocale } from "@/lib/locale";
import { getTheme } from "@/lib/theme";
import { getPublicHomeContent } from "@/server/repositories/public-content";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const { profile } = await getPublicHomeContent();

  return {
    title: {
      default: profile.displayName ? `${profile.displayName} — Student Developer` : "Portfolio",
      template: `%s — ${profile.displayName || "Portfolio"}`,
    },
    description:
      profile.summary || "A personal developer portfolio featuring projects, experience, and credentials.",
    robots: {
      index: true,
      follow: true,
    },
  };
}

export default async function PublicLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const [{ profile }, locale, theme] = await Promise.all([
    getPublicHomeContent(),
    getLocale(),
    getTheme(),
  ]);

  return (
    <>
      <a
        href="#main-content"
        className="fixed left-4 top-4 z-[100] -translate-y-24 bg-accent px-4 py-3 font-mono text-xs uppercase tracking-wider text-background transition-transform focus:translate-y-0"
      >
        Skip to content
      </a>
      <SiteHeader
        brandName={profile.displayName}
        locale={locale}
        theme={theme}
        avatarUrl={profile.avatarUrl}
      />
      <CursorAura />
      <main id="main-content">{children}</main>
      <SiteFooter profile={profile} locale={locale} />
      <Analytics />
    </>
  );
}
