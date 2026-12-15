import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { LoginForm } from "@/app/(auth)/admin/login/login-form";
import { getPublicSupabaseEnv } from "@/lib/env";
import { getAdminOwner } from "@/server/auth/owner";

export const metadata: Metadata = {
  title: "Admin sign in",
  robots: {
    index: false,
    follow: false,
    nocache: true,
  },
};

export default async function AdminLoginPage() {
  const identity = await getAdminOwner();

  if (identity) {
    redirect("/admin");
  }

  const isConfigured = Boolean(getPublicSupabaseEnv());

  return (
    <main className="grid min-h-screen lg:grid-cols-2">
      <section className="hidden border-r border-line bg-surface p-12 lg:flex lg:flex-col lg:justify-between">
        <div>
          <p className="font-mono text-[0.68rem] uppercase tracking-[0.18em] text-accent">Private workspace</p>
          <h1 className="mt-7 max-w-xl font-display text-6xl leading-[0.9] tracking-[-0.05em]">
            Keep the portfolio alive.
          </h1>
        </div>
        <p className="max-w-lg text-base leading-7 text-muted">
          Publish projects, update credentials, manage media, and replace the current résumé without editing source code.
        </p>
      </section>

      <section className="flex items-center justify-center px-5 py-16 sm:px-10">
        <div className="w-full max-w-md">
          <div className="flex items-center gap-3">
            <span className="grid h-9 w-9 place-items-center rounded-full border border-line font-mono text-xs text-accent">
              M/
            </span>
            <span className="font-display text-lg font-semibold">Mitul Admin</span>
          </div>

          <p className="mt-12 font-mono text-[0.65rem] uppercase tracking-[0.16em] text-muted">Owner access</p>
          <h2 className="mt-3 font-display text-4xl tracking-[-0.04em]">Sign in to continue</h2>

          {!isConfigured ? (
            <p className="mt-6 rounded-xl border border-amber-300/30 bg-amber-300/10 px-4 py-3 text-sm text-amber-100">
              Supabase authentication is not configured. Add the required environment variables before signing in.
            </p>
          ) : null}

          <LoginForm />
          <p className="mt-8 text-xs leading-5 text-muted">
            Owner accounts only. Public registration is disabled. Sessions use secure, HTTP-only cookies.
          </p>
        </div>
      </section>
    </main>
  );
}
