alter table public.profiles add column avatar_url text;

drop view public.public_profiles;
create view public.public_profiles as
  select id, display_name, full_name, headline, summary, bio, location, email_public, current_focus, headline_bn, summary_bn, current_focus_bn, avatar_media_id, avatar_url, seo_title, seo_description, updated_at
  from public.profiles
  where is_published = true;

grant select on public.public_profiles to anon, authenticated;
