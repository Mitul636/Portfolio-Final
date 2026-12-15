import type { Metadata } from "next";

import { getAdminDashboardSummary } from "@/server/repositories/admin-dashboard";

export const metadata: Metadata = {
  title: "Overview",
};

export const dynamic = "force-dynamic";

function formatDate(value: string | null) {
  if (!value) {
    return "Not available";
  }

  return new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

export default async function AdminOverviewPage() {
  const summary = await getAdminDashboardSummary();

  const cards = [
    { label: "Published projects", value: summary.publishedProjects, detail: "Visible on the public site" },
    { label: "Draft projects", value: summary.draftProjects, detail: "Awaiting review and publication" },
    { label: "Published certificates", value: summary.publishedCertificates, detail: "Public credential records" },
    { label: "Unpublished content", value: summary.unpublishedContent, detail: "Draft records across modules" },
    { label: "Unread messages", value: summary.unreadMessages, detail: "Contact submissions to review" },
    {
      label: "Awaiting review",
      value: summary.awaitingReview,
      detail: "Published records not yet marked as reviewed",
    },
  ];

  return (
    <div>
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-[0.62rem] uppercase tracking-[0.18em] text-accent">Dashboard</p>
          <h1 className="mt-3 font-display text-4xl tracking-[-0.04em] sm:text-5xl">Portfolio overview</h1>
          <p className="mt-3 text-sm leading-6 text-muted">Live counts from the CMS database. No synthetic analytics are shown.</p>
        </div>
        <p className="font-mono text-[0.6rem] uppercase tracking-[0.12em] text-muted">
          Last project update: {formatDate(summary.latestProjectUpdate)}
        </p>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map((card) => (
          <article key={card.label} className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
            <p className="font-mono text-[0.62rem] uppercase tracking-[0.16em] text-muted">{card.label}</p>
            <p className="mt-5 font-display text-5xl tracking-[-0.05em]">{card.value}</p>
            <p className="mt-4 text-xs leading-5 text-muted">{card.detail}</p>
          </article>
        ))}
      </div>

      <section className="mt-8 rounded-2xl border border-line bg-surface p-5 sm:p-6">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-mono text-[0.62rem] uppercase tracking-[0.16em] text-muted">Current résumé</p>
            <p className="mt-3 font-display text-2xl tracking-[-0.03em]">
              {summary.currentResume?.versionLabel ?? "No public résumé published"}
            </p>
            {summary.currentResume ? (
              <p className="mt-2 text-xs text-muted">Uploaded {formatDate(summary.currentResume.uploadedAt)}</p>
            ) : null}
          </div>
          <span className="w-fit rounded-full border border-line px-3 py-1.5 font-mono text-[0.58rem] uppercase tracking-[0.12em] text-muted">
            Upload module next
          </span>
        </div>
      </section>
    </div>
  );
}
