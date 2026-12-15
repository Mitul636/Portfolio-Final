alter table public.resumes add column variant text not null default 'general';
alter table public.resumes add column variant_label text;

create table public.project_changelog (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  title text not null,
  body text not null default '',
  kind text not null default 'update' check (kind in ('update', 'learning')),
  occurred_on date,
  sort_order integer not null default 0,
  publication_status public.publication_status not null default 'draft',
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger project_changelog_set_updated_at before update on public.project_changelog for each row execute function public.set_updated_at();
create trigger project_changelog_set_published_at before insert or update of publication_status on public.project_changelog for each row execute function public.set_published_at();

create index project_changelog_project_order on public.project_changelog(project_id, sort_order);
create index project_changelog_publication on public.project_changelog(publication_status, occurred_on desc);

alter table public.project_changelog enable row level security;

create policy project_changelog_owner_all on public.project_changelog for all using (public.is_admin_owner()) with check (public.is_admin_owner());

alter table public.profiles add column headline_bn text;
alter table public.profiles add column summary_bn text;
alter table public.profiles add column current_focus_bn text;

alter table public.projects add column title_bn text;
alter table public.projects add column subtitle_bn text;
alter table public.projects add column summary_bn text;
alter table public.projects add column problem_bn text;
alter table public.projects add column solution_bn text;

alter table public.notes add column title_bn text;
alter table public.notes add column summary_bn text;
alter table public.notes add column body_bn text;

drop view public.public_profiles;
create view public.public_profiles as
  select id, display_name, full_name, headline, summary, bio, location, email_public, current_focus, headline_bn, summary_bn, current_focus_bn, avatar_media_id, seo_title, seo_description, updated_at
  from public.profiles
  where is_published = true;

drop view public.public_projects;
create view public.public_projects as
  select id, title, slug, subtitle, summary, problem, solution, contribution, technical_details, challenges, learnings, results, status, start_date, end_date, date_display_text, is_featured, sort_order, repository_url, demo_url, video_url, title_bn, subtitle_bn, summary_bn, problem_bn, solution_bn, seo_title, seo_description, published_at, updated_at
  from public.projects
  where publication_status = 'published';

drop view public.public_notes;
create view public.public_notes as
  select id, title, slug, summary, body, tags, reading_time_minutes, published_at, title_bn, summary_bn, body_bn, seo_title, seo_description
  from public.notes
  where publication_status = 'published';

drop view public.public_resumes;
create view public.public_resumes as
  select r.id, r.version_label, r.variant, r.variant_label, r.media_id, r.uploaded_at, r.is_current, r.notes, m.storage_path, m.bucket, m.file_name, m.mime_type, m.file_size
  from public.resumes r
  join public.media m on m.id = r.media_id
  where r.is_public = true and m.is_public = true;

create view public.public_project_changelog as
  select c.id, c.project_id, c.title, c.body, c.kind, c.occurred_on, c.sort_order, c.published_at
  from public.project_changelog c
  join public.projects p on p.id = c.project_id
  where c.publication_status = 'published' and p.publication_status = 'published';

grant select on public.public_profiles to anon, authenticated;
grant select on public.public_projects to anon, authenticated;
grant select on public.public_notes to anon, authenticated;
grant select on public.public_resumes to anon, authenticated;
grant select on public.public_project_changelog to anon, authenticated;
