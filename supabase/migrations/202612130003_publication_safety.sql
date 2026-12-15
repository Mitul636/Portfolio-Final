create or replace view public.public_profile_links as
  select l.id, l.profile_id, l.label, l.url, l.kind, l.icon, l.sort_order
  from public.profile_links l
  join public.profiles p on p.id = l.profile_id
  where l.is_public = true and p.is_published = true;

update storage.buckets
set
  public = true,
  file_size_limit = 15728640,
  allowed_mime_types = array['application/pdf', 'image/jpeg', 'image/png', 'image/webp']
where id = 'portfolio-public';

create policy storage_private_owner_select on storage.objects
  for select
  using (bucket_id = 'portfolio-private' and public.is_admin_owner());
