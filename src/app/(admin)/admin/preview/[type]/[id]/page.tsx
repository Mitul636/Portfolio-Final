import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { GenericContentPreview } from "@/components/admin/cms/generic-content-preview";
import { ProjectPreview } from "@/components/admin/cms/project-preview";
import { getCmsModuleConfig } from "@/domain/cms/modules";
import { getSupabaseAdminClient } from "@/lib/supabase/admin";
import { getCmsRecord } from "@/server/repositories/cms";

interface PreviewPageProps {
  params: Promise<{ type: string; id: string }>;
}

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Draft preview",
  robots: {
    index: false,
    follow: false,
    nocache: true,
  },
};

export default async function PreviewPage({ params }: PreviewPageProps) {
  const { type, id } = await params;

  if (type !== "project") {
    const moduleConfig = getCmsModuleConfig(type);
    const record = moduleConfig ? await getCmsRecord(type, id) : null;

    if (!moduleConfig || !record) {
      notFound();
    }

    return <GenericContentPreview module={moduleConfig} record={record} />;
  }

  const supabase = getSupabaseAdminClient();

  if (!supabase) {
    notFound();
  }

  const { data: project, error } = await supabase
    .from("projects")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error || !project) {
    notFound();
  }

  const [{ data: categoryLinks }, { data: categories }, { data: skillLinks }, { data: skills }] =
    await Promise.all([
      supabase.from("project_category_links").select("category_id").eq("project_id", id),
      supabase.from("project_categories").select("id, name"),
      supabase.from("project_skills").select("skill_id").eq("project_id", id),
      supabase.from("skills").select("id, name"),
    ]);

  const categoryNames = (categories ?? [])
    .filter((category) =>
      (categoryLinks ?? []).some((link) => link.category_id === category.id),
    )
    .map((category) => category.name);
  const skillNames = (skills ?? [])
    .filter((skill) => (skillLinks ?? []).some((link) => link.skill_id === skill.id))
    .map((skill) => skill.name);

  return (
    <ProjectPreview
      project={project}
      categories={categoryNames}
      skills={skillNames}
    />
  );
}
