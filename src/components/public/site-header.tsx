"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

import { LocaleSwitcher } from "@/components/public/locale-switcher";
import { ThemeToggle } from "@/components/public/theme-toggle";
import { ArrowUpRightIcon, CloseIcon, MenuIcon } from "@/components/ui/icons";
import { getUiStrings, type Locale } from "@/domain/i18n/strings";
import type { Theme } from "@/domain/theme/strings";

export function SiteHeader({
  brandName,
  locale,
  theme,
  avatarUrl,
}: {
  brandName: string;
  locale: Locale;
  theme: Theme;
  avatarUrl?: string;
}) {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const brandInitials = brandName ? `${brandName.charAt(0)}/` : "—";
  const strings = getUiStrings(locale);

  const navigation = [
    { label: strings.navigation.home, href: "/" },
    { label: strings.navigation.about, href: "/about" },
    { label: strings.navigation.work, href: "/work" },
    { label: strings.navigation.now, href: "/now" },
    { label: strings.navigation.notes, href: "/notes" },
    { label: strings.navigation.experience, href: "/experience" },
    { label: strings.navigation.certificates, href: "/certifications" },
    { label: strings.navigation.contact, href: "/contact" },
  ];

  const closeMenu = () => setIsOpen(false);

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-background/90 backdrop-blur-xl">
      <div className="mx-auto flex h-18 max-w-[1440px] items-center justify-between px-5 sm:px-8 lg:px-12">
        <Link
          href="/"
          onClick={closeMenu}
          className="group inline-flex items-center gap-3"
          aria-label={`${brandName || "Portfolio"}, home`}
        >
          <span className="grid h-9 w-9 place-items-center overflow-hidden rounded-full border border-line font-mono text-xs text-accent transition-colors group-hover:border-accent">
            {avatarUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={avatarUrl} alt="" width={36} height={36} className="h-full w-full object-cover" />
            ) : (
              brandInitials
            )}
          </span>
          <span className="font-display text-lg font-semibold tracking-tight">{brandName}</span>
        </Link>

        <nav className="hidden items-center gap-4 text-sm lg:flex xl:gap-6" aria-label="Primary navigation">
          {navigation.map((item) => {
            const isActive = pathname === item.href;

            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={`relative py-2 text-sm transition-colors ${
                  isActive ? "text-foreground" : "text-muted hover:text-foreground"
                }`}
              >
                {item.label}
                <span
                  className={`absolute inset-x-0 -bottom-0.5 h-px origin-left bg-accent transition-transform ${
                    isActive ? "scale-x-100" : "scale-x-0"
                  }`}
                  aria-hidden="true"
                />
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          <LocaleSwitcher locale={locale} />
          <ThemeToggle initialTheme={theme} />
          <Link
            href="/resume"
            className="inline-flex min-h-10 items-center gap-2 rounded-full border border-line px-4 text-xs font-semibold uppercase tracking-[0.12em] transition-colors hover:border-accent hover:text-accent"
          >
            {strings.actions.resume}
            <ArrowUpRightIcon className="h-3.5 w-3.5" />
          </Link>
        </div>

        <button
          type="button"
          className="grid h-11 w-11 place-items-center rounded-full border border-line lg:hidden"
          aria-label={isOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={isOpen}
          aria-controls="mobile-navigation"
          onClick={() => setIsOpen((open) => !open)}
        >
          {isOpen ? <CloseIcon className="h-5 w-5" /> : <MenuIcon className="h-5 w-5" />}
        </button>
      </div>

      <div
        id="mobile-navigation"
        className={`overflow-hidden border-line transition-[max-height,opacity] duration-300 lg:hidden ${
          isOpen ? "max-h-[520px] border-t opacity-100" : "max-h-0 opacity-0"
        }`}
      >
        <nav className="mx-auto flex max-w-[1440px] flex-col px-5 py-5 sm:px-8" aria-label="Mobile navigation">
          {navigation.map((item, index) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={closeMenu}
              aria-current={pathname === item.href ? "page" : undefined}
              className="flex min-h-12 items-center justify-between border-b border-line font-display text-2xl tracking-tight last:border-b-0"
            >
              <span>{item.label}</span>
              <span className="font-mono text-[0.65rem] text-muted">
                {String(index + 1).padStart(2, "0")}
              </span>
            </Link>
          ))}
          <div className="mt-5 flex flex-col gap-3">
            <LocaleSwitcher locale={locale} />
            <ThemeToggle initialTheme={theme} />
            <Link
              href="/resume"
              onClick={closeMenu}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-accent px-5 text-sm font-semibold text-background"
            >
              {strings.actions.downloadResume}
              <ArrowUpRightIcon className="h-4 w-4" />
            </Link>
          </div>
        </nav>
      </div>
    </header>
  );
}
