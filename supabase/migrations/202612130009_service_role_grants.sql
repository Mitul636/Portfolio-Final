-- Grants the server-side admin client (service role) the privileges it actually uses.
-- The public role keeps exactly the access defined by the earlier migrations:
-- select on public_* views only, and no access to base tables.
-- anon / authenticated grants, RLS policies, views and storage policies are unchanged.

grant usage on schema public to service_role;

grant select, insert, update, delete on table
  public.admin_users,
  public.achievements,
  public.certifications,
  public.contact_messages,
  public.content_reviews,
  public.education,
  public.experience,
  public.focus_areas,
  public.media,
  public.notes,
  public.now_entries,
  public.organizations,
  public.profile_links,
  public.profiles,
  public.project_categories,
  public.project_category_links,
  public.project_changelog,
  public.project_features,
  public.project_links,
  public.project_media,
  public.project_relations,
  public.project_skills,
  public.projects,
  public.resumes,
  public.site_settings,
  public.skill_categories,
  public.skills
to service_role;

-- Default privileges only apply to objects created by the specified role, so they are
-- declared for the roles that actually create schema objects: the role running this
-- migration and, when present, postgres and supabase_admin. The guard keeps the
-- migration safe to run from a role that cannot administer the other ones.
-- No default privileges are created for functions: the application never calls a
-- database function over PostgREST.
do $$
begin
  if exists (select 1 from pg_roles where rolname = 'postgres') then
    begin
      execute 'alter default privileges for role postgres in schema public grant select, insert, update, delete on tables to service_role';
      execute 'alter default privileges for role postgres in schema public grant usage, select on sequences to service_role';
    exception when insufficient_privilege then
      raise notice 'default privileges for role postgres skipped: insufficient privilege';
    end;
  end if;

  if exists (select 1 from pg_roles where rolname = 'supabase_admin') then
    begin
      execute 'alter default privileges for role supabase_admin in schema public grant select, insert, update, delete on tables to service_role';
      execute 'alter default privileges for role supabase_admin in schema public grant usage, select on sequences to service_role';
    exception when insufficient_privilege then
      raise notice 'default privileges for role supabase_admin skipped: insufficient privilege';
    end;
  end if;

  execute 'alter default privileges in schema public grant select, insert, update, delete on tables to service_role';
  execute 'alter default privileges in schema public grant usage, select on sequences to service_role';
end $$;
