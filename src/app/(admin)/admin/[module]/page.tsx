import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { CmsModuleManager } from "@/components/admin/cms/cms-module-manager";
import { MediaManager } from "@/components/admin/cms/media-manager";
import { MessagesManager } from "@/components/admin/cms/messages-manager";
import { ResumeManager } from "@/components/admin/cms/resume-manager";
import { getCmsModuleConfig } from "@/domain/cms/modules";
import { getPublicSupabaseEnv } from "@/lib/env";
import { getSupabaseAdminClient } from "@/lib/supabase/admin";
import {
  getCmsRecords,
  getLinkedRelationIds,
  getRelationOptions,
  getReviewedRecordIds,
  type CmsRecord,
} from "@/server/repositories/cms";

interface AdminModulePageProps {
  params: Promise<{ module: string }>;
}

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: AdminModulePageProps): Promise<Metadata> {
  const { module: moduleSlug } = await params;
  const moduleConfig = getCmsModuleConfig(moduleSlug);

  return {
    title: moduleConfig?.label ?? "Admin module",
  };
}

async function getResumeRecords(): Promise<CmsRecord[]> {
  const supabase = getSupabaseAdminClient();

  if (!supabase) {
    return [];
  }

  const { data, error } = await supabase
    .from("resumes")
    .select("*, media:media_id(*)")
    .order("uploaded_at", { ascending: false });

  return error ? [] : ((data ?? []) as CmsRecord[]);
}

export default async function AdminModulePage({ params }: AdminModulePageProps) {
  const { module: moduleSlug } = await params;
  const moduleConfig = getCmsModuleConfig(moduleSlug);

  if (!moduleConfig) {
    notFound();
  }

  const records = await getCmsRecords(moduleSlug);

  if (moduleSlug === "media") {
    const publicEnv = getPublicSupabaseEnv();

    return (
      <div>
        <header className="mb-8">
          <p className="font-mono text-[0.62rem] uppercase tracking-[0.18em] text-accent">Content module</p>
          <h1 className="mt-3 font-display text-4xl tracking-[-0.04em] sm:text-5xl">Media library</h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-muted">{moduleConfig.description}</p>
        </header>
        <MediaManager
          records={records}
          publicBaseUrl={publicEnv?.NEXT_PUBLIC_SUPABASE_URL ?? ""}
        />
      </div>
    );
  }

  if (moduleSlug === "resume") {
    return (
      <div>
        <header className="mb-8">
          <p className="font-mono text-[0.62rem] uppercase tracking-[0.18em] text-accent">Content module</p>
          <h1 className="mt-3 font-display text-4xl tracking-[-0.04em] sm:text-5xl">Résumé versions</h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-muted">{moduleConfig.description}</p>
        </header>
        <ResumeManager records={await getResumeRecords()} />
      </div>
    );
  }

  if (moduleSlug === "messages") {
    return (
      <div>
        <header className="mb-8">
          <p className="font-mono text-[0.62rem] uppercase tracking-[0.18em] text-accent">Content module</p>
          <h1 className="mt-3 font-display text-4xl tracking-[-0.04em] sm:text-5xl">Message inbox</h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-muted">{moduleConfig.description}</p>
        </header>
        <MessagesManager records={records} />
      </div>
    );
  }

  const relationOptions = await getRelationOptions(moduleConfig);
  const linkedRelations: Record<string, Record<string, string[]>> = {};

  for (const record of records) {
    linkedRelations[record.id] = {};

    for (const field of moduleConfig.fields) {
      if (field.type === "multi-relation" && field.relation) {
        linkedRelations[record.id][field.name] = await getLinkedRelationIds(field.relation, record.id);
      }
    }
  }

  const reviewedRecordIds = moduleConfig.publicationField
    ? await getReviewedRecordIds(moduleSlug)
    : [];

  return (
    <div>
      <header className="mb-8">
        <p className="font-mono text-[0.62rem] uppercase tracking-[0.18em] text-accent">Content module</p>
        <h1 className="mt-3 font-display text-4xl tracking-[-0.04em] sm:text-5xl">{moduleConfig.label}</h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-muted">{moduleConfig.description}</p>
      </header>
      <CmsModuleManager
        module={moduleConfig}
        records={records}
        relationOptions={relationOptions}
        linkedRelations={linkedRelations}
        reviewedRecordIds={reviewedRecordIds}
      />
    </div>
  );
}
