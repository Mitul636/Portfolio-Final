import type { Metadata } from "next";
import Link from "next/link";

import { AdminNavigation } from "@/components/admin/admin-navigation";
import { logoutOwner } from "@/server/actions/auth";
import { requireAdminOwner } from "@/server/auth/owner";

export const metadata: Metadata = {
  title: {
    default: "Admin",
    template: "%s — Mitul Admin",
  },
  robots: {
    index: false,
    follow: false,
    nocache: true,
  },
};

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const identity = await requireAdminOwner();

  return (
    <div className="min-h-screen bg-background lg:grid lg:grid-cols-[18rem_1fr]">
      <aside className="border-b border-line bg-surface lg:sticky lg:top-0 lg:h-screen lg:border-b-0 lg:border-r">
        <div className="flex h-full flex-col overflow-y-auto p-5 lg:p-6">
          <div className="flex items-center justify-between">
            <Link href="/admin" className="flex items-center gap-3">
              <span className="grid h-9 w-9 place-items-center rounded-full border border-line font-mono text-xs text-accent">
                M/
              </span>
              <span>
                <span className="block font-display text-lg font-semibold tracking-tight">Mitul Admin</span>
                <span className="block font-mono text-[0.55rem] uppercase tracking-[0.14em] text-muted">
                  Owner workspace
                </span>
              </span>
            </Link>
          </div>

          <div className="mt-8 flex-1">
            <AdminNavigation />
          </div>

          <div className="mt-8 border-t border-line pt-5">
            <div className="px-3">
              <p className="truncate text-sm font-medium">{identity.adminUser.display_name}</p>
              <p className="mt-1 truncate font-mono text-[0.58rem] text-muted">{identity.adminUser.email}</p>
            </div>
            <form action={logoutOwner} className="mt-4">
              <button
                type="submit"
                className="min-h-11 w-full rounded-xl border border-line px-4 text-left text-sm text-muted transition-colors hover:border-accent hover:text-accent"
              >
                Sign out
              </button>
            </form>
          </div>
        </div>
      </aside>

      <div className="min-w-0">
        <header className="border-b border-line bg-background/90 px-5 py-4 backdrop-blur sm:px-8 lg:px-10">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="font-mono text-[0.6rem] uppercase tracking-[0.18em] text-muted">Private CMS</p>
              <p className="mt-1 text-sm text-foreground">Content administration</p>
            </div>
            <Link
              href="/"
              target="_blank"
              className="inline-flex min-h-10 items-center rounded-full border border-line px-4 text-xs font-semibold uppercase tracking-[0.1em] text-muted transition-colors hover:border-accent hover:text-accent"
            >
              View site
            </Link>
          </div>
        </header>
        <main id="admin-main" className="px-5 py-8 sm:px-8 lg:px-10 lg:py-10">
          {children}
        </main>
      </div>
    </div>
  );
}
