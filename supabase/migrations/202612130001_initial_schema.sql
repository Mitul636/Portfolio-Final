create extension if not exists pgcrypto;

create type public.publication_status as enum ('draft', 'published', 'archived');
create type public.project_stage as enum ('concept', 'in_progress', 'prototype', 'completed');
create type public.work_type as enum ('part_time', 'owner', 'freelance', 'internship', 'contract', 'volunteer', 'other');
create type public.relationship_type as enum ('co_owner', 'partner', 'provider', 'member', 'volunteer', 'other');
create type public.proficiency_level as enum ('learning', 'familiar', 'practicing', 'confident');
create type public.credential_status as enum ('completed', 'in_progress', 'expired');
create type public.message_status as enum ('unread', 'read', 'archived', 'spam');

create table public.admin_users (
  id uuid primary key default gen_random_uuid(),
  auth_user_id uuid not null unique references auth.users(id) on delete cascade,
  email text not null unique,
  display_name text not null,
  is_owner boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.profiles (
  id uuid primary key default gen_random_uuid(),
  display_name text not null,
  full_name text not null,
  headline text,
  summary text,
  bio text,
  location text,
  email_public text,
  current_focus text,
  avatar_media_id uuid,
  is_published boolean not null default false,
  seo_title text,
  seo_description text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.profile_links (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  label text not null,
  url text not null,
  kind text not null,
  icon text,
  sort_order integer not null default 0,
  is_public boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.focus_areas (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  icon text,
  sort_order integer not null default 0,
  publication_status public.publication_status not null default 'draft',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.skill_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  slug text not null unique,
  description text,
  sort_order integer not null default 0,
  is_public boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.skills (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  category_id uuid references public.skill_categories(id) on delete set null,
  context text,
  proficiency public.proficiency_level,
  icon text,
  website_url text,
  publication_status public.publication_status not null default 'draft',
  sort_order integer not null default 0,
  admin_note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.projects (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  subtitle text,
  summary text,
  problem text,
  solution text,
  contribution text,
  technical_details text,
  challenges text,
  learnings text,
  results text,
  status public.project_stage not null default 'in_progress',
  start_date date,
  end_date date,
  date_display_text text,
  date_precision text,
  is_featured boolean not null default false,
  publication_status public.publication_status not null default 'draft',
  sort_order integer not null default 0,
  repository_url text,
  demo_url text,
  video_url text,
  seo_title text,
  seo_description text,
  published_at timestamptz,
  admin_note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint projects_date_range check (end_date is null or start_date is null or end_date >= start_date)
);

create table public.project_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  slug text not null unique,
  description text,
  sort_order integer not null default 0,
  is_public boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.project_category_links (
  project_id uuid not null references public.projects(id) on delete cascade,
  category_id uuid not null references public.project_categories(id) on delete cascade,
  primary key (project_id, category_id)
);

create table public.project_skills (
  project_id uuid not null references public.projects(id) on delete cascade,
  skill_id uuid not null references public.skills(id) on delete cascade,
  primary key (project_id, skill_id)
);

create table public.media (
  id uuid primary key default gen_random_uuid(),
  storage_path text not null,
  bucket text not null,
  file_name text not null,
  mime_type text not null,
  file_size bigint not null check (file_size >= 0),
  width integer check (width is null or width > 0),
  height integer check (height is null or height > 0),
  alt_text text,
  caption text,
  is_public boolean not null default false,
  uploaded_by uuid references public.admin_users(id) on delete set null,
  uploaded_at timestamptz not null default now(),
  unique (bucket, storage_path)
);

create table public.project_media (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  media_id uuid not null references public.media(id) on delete cascade,
  caption text,
  alt_text text,
  sort_order integer not null default 0,
  is_cover boolean not null default false
);

create unique index project_media_one_cover
  on public.project_media (project_id)
  where is_cover = true;

create table public.project_features (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  title text not null,
  description text,
  sort_order integer not null default 0
);

create table public.project_links (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  label text not null,
  url text not null,
  kind text not null,
  sort_order integer not null default 0,
  is_public boolean not null default true
);

create table public.experience (
  id uuid primary key default gen_random_uuid(),
  organization_name text not null,
  role_title text not null,
  work_type public.work_type,
  location text,
  start_date date,
  end_date date,
  date_display_text text,
  date_precision text,
  is_current boolean not null default false,
  description text,
  responsibilities jsonb not null default '[]'::jsonb,
  publication_status public.publication_status not null default 'draft',
  sort_order integer not null default 0,
  admin_note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint experience_date_range check (end_date is null or start_date is null or end_date >= start_date),
  constraint experience_current_has_no_end check (not is_current or end_date is null),
  constraint experience_responsibilities_array check (jsonb_typeof(responsibilities) = 'array')
);

create table public.organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  role_title text not null,
  relationship_type public.relationship_type,
  location text,
  start_date date,
  end_date date,
  date_display_text text,
  date_precision text,
  is_current boolean not null default false,
  description text,
  website_url text,
  publication_status public.publication_status not null default 'draft',
  sort_order integer not null default 0,
  admin_note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint organizations_date_range check (end_date is null or start_date is null or end_date >= start_date),
  constraint organizations_current_has_no_end check (not is_current or end_date is null)
);

create table public.education (
  id uuid primary key default gen_random_uuid(),
  institution text not null,
  level text,
  field_of_study text,
  location text,
  start_date date,
  expected_end_date date,
  date_display_text text,
  date_precision text,
  is_current boolean not null default false,
  description text,
  publication_status public.publication_status not null default 'draft',
  sort_order integer not null default 0,
  admin_note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint education_date_range check (expected_end_date is null or start_date is null or expected_end_date >= start_date),
  constraint education_current_has_no_end check (not is_current or expected_end_date is null)
);

create table public.certifications (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  issuer text,
  issue_date date,
  expiry_date date,
  date_display_text text,
  date_precision text,
  credential_id text,
  credential_url text,
  description text,
  media_id uuid references public.media(id) on delete set null,
  status public.credential_status not null default 'completed',
  publication_status public.publication_status not null default 'draft',
  sort_order integer not null default 0,
  admin_note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint certifications_date_range check (expiry_date is null or issue_date is null or expiry_date >= issue_date)
);

create table public.achievements (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  event_name text,
  issuer_or_organizer text,
  date date,
  date_display_text text,
  date_precision text,
  result text,
  description text,
  media_id uuid references public.media(id) on delete set null,
  related_project_id uuid references public.projects(id) on delete set null,
  publication_status public.publication_status not null default 'draft',
  sort_order integer not null default 0,
  admin_note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.resumes (
  id uuid primary key default gen_random_uuid(),
  version_label text not null,
  media_id uuid not null references public.media(id) on delete restrict,
  uploaded_at timestamptz not null default now(),
  is_current boolean not null default false,
  is_public boolean not null default false,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index resumes_one_current
  on public.resumes (is_current)
  where is_current = true;

create table public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  subject text,
  message text not null,
  status public.message_status not null default 'unread',
  received_at timestamptz not null default now(),
  abuse_key text
);

create table public.site_settings (
  id uuid primary key default gen_random_uuid(),
  setting_key text not null unique,
  setting_value jsonb not null default '{}'::jsonb,
  is_public boolean not null default false,
  updated_at timestamptz not null default now()
);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create or replace function public.set_published_at()
returns trigger
language plpgsql
security invoker
set search_path = public
as $$
begin
  if new.publication_status = 'published' and (tg_op = 'INSERT' or old.publication_status is distinct from 'published') then
    new.published_at = now();
  elsif new.publication_status <> 'published' then
    new.published_at = null;
  end if;
  return new;
end;
$$;

create or replace function public.is_admin_owner()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.admin_users
    where auth_user_id = auth.uid()
      and is_owner = true
  );
$$;

create trigger admin_users_set_updated_at before update on public.admin_users for each row execute function public.set_updated_at();
create trigger profiles_set_updated_at before update on public.profiles for each row execute function public.set_updated_at();
create trigger profile_links_set_updated_at before update on public.profile_links for each row execute function public.set_updated_at();
create trigger focus_areas_set_updated_at before update on public.focus_areas for each row execute function public.set_updated_at();
create trigger skill_categories_set_updated_at before update on public.skill_categories for each row execute function public.set_updated_at();
create trigger skills_set_updated_at before update on public.skills for each row execute function public.set_updated_at();
create trigger projects_set_updated_at before update on public.projects for each row execute function public.set_updated_at();
create trigger project_categories_set_updated_at before update on public.project_categories for each row execute function public.set_updated_at();
create trigger experience_set_updated_at before update on public.experience for each row execute function public.set_updated_at();
create trigger organizations_set_updated_at before update on public.organizations for each row execute function public.set_updated_at();
create trigger education_set_updated_at before update on public.education for each row execute function public.set_updated_at();
create trigger certifications_set_updated_at before update on public.certifications for each row execute function public.set_updated_at();
create trigger achievements_set_updated_at before update on public.achievements for each row execute function public.set_updated_at();
create trigger resumes_set_updated_at before update on public.resumes for each row execute function public.set_updated_at();
create trigger site_settings_set_updated_at before update on public.site_settings for each row execute function public.set_updated_at();
create trigger projects_set_published_at before insert or update of publication_status on public.projects for each row execute function public.set_published_at();

create index profile_links_profile_order on public.profile_links(profile_id, sort_order);
create index focus_areas_order on public.focus_areas(sort_order);
create index skill_categories_order on public.skill_categories(sort_order);
create index skills_category_order on public.skills(category_id, sort_order);
create index projects_publication_feature_order on public.projects(publication_status, is_featured, sort_order);
create index projects_published_at on public.projects(published_at desc);
create index project_categories_order on public.project_categories(sort_order);
create index experience_publication_order on public.experience(publication_status, sort_order);
create index organizations_publication_order on public.organizations(publication_status, sort_order);
create index education_publication_order on public.education(publication_status, sort_order);
create index certifications_publication_order on public.certifications(publication_status, sort_order);
create index achievements_publication_order on public.achievements(publication_status, sort_order);
create index contact_messages_status_received on public.contact_messages(status, received_at desc);

alter table public.profiles add constraint profiles_avatar_media_id_fkey foreign key (avatar_media_id) references public.media(id) on delete set null;

alter table public.admin_users enable row level security;
alter table public.profiles enable row level security;
alter table public.profile_links enable row level security;
alter table public.focus_areas enable row level security;
alter table public.skill_categories enable row level security;
alter table public.skills enable row level security;
alter table public.project_categories enable row level security;
alter table public.projects enable row level security;
alter table public.project_category_links enable row level security;
alter table public.project_skills enable row level security;
alter table public.media enable row level security;
alter table public.project_media enable row level security;
alter table public.project_features enable row level security;
alter table public.project_links enable row level security;
alter table public.experience enable row level security;
alter table public.organizations enable row level security;
alter table public.education enable row level security;
alter table public.certifications enable row level security;
alter table public.achievements enable row level security;
alter table public.resumes enable row level security;
alter table public.contact_messages enable row level security;
alter table public.site_settings enable row level security;

create policy admin_users_owner_all on public.admin_users for all using (public.is_admin_owner()) with check (public.is_admin_owner());
create policy profiles_owner_all on public.profiles for all using (public.is_admin_owner()) with check (public.is_admin_owner());
create policy profile_links_owner_all on public.profile_links for all using (public.is_admin_owner()) with check (public.is_admin_owner());
create policy focus_areas_owner_all on public.focus_areas for all using (public.is_admin_owner()) with check (public.is_admin_owner());
create policy skill_categories_owner_all on public.skill_categories for all using (public.is_admin_owner()) with check (public.is_admin_owner());
create policy skills_owner_all on public.skills for all using (public.is_admin_owner()) with check (public.is_admin_owner());
create policy project_categories_owner_all on public.project_categories for all using (public.is_admin_owner()) with check (public.is_admin_owner());
create policy projects_owner_all on public.projects for all using (public.is_admin_owner()) with check (public.is_admin_owner());
create policy project_category_links_owner_all on public.project_category_links for all using (public.is_admin_owner()) with check (public.is_admin_owner());
create policy project_skills_owner_all on public.project_skills for all using (public.is_admin_owner()) with check (public.is_admin_owner());
create policy media_owner_all on public.media for all using (public.is_admin_owner()) with check (public.is_admin_owner());
create policy project_media_owner_all on public.project_media for all using (public.is_admin_owner()) with check (public.is_admin_owner());
create policy project_features_owner_all on public.project_features for all using (public.is_admin_owner()) with check (public.is_admin_owner());
create policy project_links_owner_all on public.project_links for all using (public.is_admin_owner()) with check (public.is_admin_owner());
create policy experience_owner_all on public.experience for all using (public.is_admin_owner()) with check (public.is_admin_owner());
create policy organizations_owner_all on public.organizations for all using (public.is_admin_owner()) with check (public.is_admin_owner());
create policy education_owner_all on public.education for all using (public.is_admin_owner()) with check (public.is_admin_owner());
create policy certifications_owner_all on public.certifications for all using (public.is_admin_owner()) with check (public.is_admin_owner());
create policy achievements_owner_all on public.achievements for all using (public.is_admin_owner()) with check (public.is_admin_owner());
create policy resumes_owner_all on public.resumes for all using (public.is_admin_owner()) with check (public.is_admin_owner());
create policy contact_messages_owner_all on public.contact_messages for all using (public.is_admin_owner()) with check (public.is_admin_owner());
create policy site_settings_owner_all on public.site_settings for all using (public.is_admin_owner()) with check (public.is_admin_owner());

create view public.public_profiles as
  select id, display_name, full_name, headline, summary, bio, location, email_public, current_focus, avatar_media_id, seo_title, seo_description, updated_at
  from public.profiles
  where is_published = true;

create view public.public_profile_links as
  select id, profile_id, label, url, kind, icon, sort_order
  from public.profile_links
  where is_public = true;

create view public.public_focus_areas as
  select id, title, description, icon, sort_order
  from public.focus_areas
  where publication_status = 'published';

create view public.public_skill_categories as
  select id, name, slug, description, sort_order
  from public.skill_categories
  where is_public = true;

create view public.public_skills as
  select s.id, s.name, s.slug, s.category_id, s.context, s.proficiency, s.icon, s.website_url, s.sort_order
  from public.skills s
  join public.skill_categories c on c.id = s.category_id
  where s.publication_status = 'published' and c.is_public = true;

create view public.public_projects as
  select id, title, slug, subtitle, summary, problem, solution, contribution, technical_details, challenges, learnings, results, status, start_date, end_date, date_display_text, is_featured, sort_order, repository_url, demo_url, video_url, seo_title, seo_description, published_at, updated_at
  from public.projects
  where publication_status = 'published';

create view public.public_project_categories as
  select id, name, slug, description, sort_order
  from public.project_categories
  where is_public = true;

create view public.public_project_category_links as
  select l.project_id, l.category_id
  from public.project_category_links l
  join public.projects p on p.id = l.project_id
  join public.project_categories c on c.id = l.category_id
  where p.publication_status = 'published' and c.is_public = true;

create view public.public_project_skills as
  select l.project_id, l.skill_id
  from public.project_skills l
  join public.projects p on p.id = l.project_id
  join public.skills s on s.id = l.skill_id
  where p.publication_status = 'published' and s.publication_status = 'published';

create view public.public_media as
  select id, storage_path, bucket, file_name, mime_type, file_size, width, height, alt_text, caption, uploaded_at
  from public.media
  where is_public = true;

create view public.public_project_media as
  select pm.id, pm.project_id, pm.media_id, pm.caption, pm.alt_text, pm.sort_order, pm.is_cover
  from public.project_media pm
  join public.projects p on p.id = pm.project_id
  join public.media m on m.id = pm.media_id
  where p.publication_status = 'published' and m.is_public = true;

create view public.public_project_features as
  select f.id, f.project_id, f.title, f.description, f.sort_order
  from public.project_features f
  join public.projects p on p.id = f.project_id
  where p.publication_status = 'published';

create view public.public_project_links as
  select l.id, l.project_id, l.label, l.url, l.kind, l.sort_order
  from public.project_links l
  join public.projects p on p.id = l.project_id
  where p.publication_status = 'published' and l.is_public = true;

create view public.public_experience as
  select id, organization_name, role_title, work_type, location, start_date, end_date, date_display_text, is_current, description, responsibilities, sort_order
  from public.experience
  where publication_status = 'published';

create view public.public_organizations as
  select id, name, role_title, relationship_type, location, start_date, end_date, date_display_text, is_current, description, website_url, sort_order
  from public.organizations
  where publication_status = 'published';

create view public.public_education as
  select id, institution, level, field_of_study, location, start_date, expected_end_date, date_display_text, is_current, description, sort_order
  from public.education
  where publication_status = 'published';

create view public.public_certifications as
  select id, title, issuer, issue_date, expiry_date, date_display_text, credential_id, credential_url, description, media_id, status, sort_order
  from public.certifications
  where publication_status = 'published';

create view public.public_achievements as
  select id, title, event_name, issuer_or_organizer, date, date_display_text, result, description, media_id, related_project_id, sort_order
  from public.achievements
  where publication_status = 'published';

create view public.public_resumes as
  select r.id, r.version_label, r.media_id, r.uploaded_at, r.notes, m.storage_path, m.bucket, m.file_name, m.mime_type, m.file_size
  from public.resumes r
  join public.media m on m.id = r.media_id
  where r.is_current = true and r.is_public = true and m.is_public = true;

create view public.public_site_settings as
  select setting_key, setting_value, updated_at
  from public.site_settings
  where is_public = true;

revoke all on all tables in schema public from anon, authenticated;
revoke all on all sequences in schema public from anon, authenticated;
revoke all on all functions in schema public from anon, authenticated;
grant select on public.public_profiles to anon, authenticated;
grant select on public.public_profile_links to anon, authenticated;
grant select on public.public_focus_areas to anon, authenticated;
grant select on public.public_skill_categories to anon, authenticated;
grant select on public.public_skills to anon, authenticated;
grant select on public.public_projects to anon, authenticated;
grant select on public.public_project_categories to anon, authenticated;
grant select on public.public_project_category_links to anon, authenticated;
grant select on public.public_project_skills to anon, authenticated;
grant select on public.public_media to anon, authenticated;
grant select on public.public_project_media to anon, authenticated;
grant select on public.public_project_features to anon, authenticated;
grant select on public.public_project_links to anon, authenticated;
grant select on public.public_experience to anon, authenticated;
grant select on public.public_organizations to anon, authenticated;
grant select on public.public_education to anon, authenticated;
grant select on public.public_certifications to anon, authenticated;
grant select on public.public_achievements to anon, authenticated;
grant select on public.public_resumes to anon, authenticated;
grant select on public.public_site_settings to anon, authenticated;
grant execute on function public.is_admin_owner() to anon, authenticated;
grant usage on schema public to anon, authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('portfolio-public', 'portfolio-public', true, 8388608, array['image/jpeg', 'image/png', 'image/webp']),
  ('portfolio-private', 'portfolio-private', false, 15728640, array['application/pdf', 'image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

create policy storage_public_read on storage.objects for select using (bucket_id = 'portfolio-public');
create policy storage_admin_insert on storage.objects for insert with check (public.is_admin_owner());
create policy storage_admin_update on storage.objects for update using (public.is_admin_owner()) with check (public.is_admin_owner());
create policy storage_admin_delete on storage.objects for delete using (public.is_admin_owner());