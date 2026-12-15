create table public.project_relations (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  related_project_id uuid not null references public.projects(id) on delete cascade,
  sort_order integer not null default 0,
  unique (project_id, related_project_id),
  check (project_id <> related_project_id)
);

alter table public.project_relations enable row level security;

create policy project_relations_owner_all on public.project_relations
  for all
  using (public.is_admin_owner())
  with check (public.is_admin_owner());

create view public.public_project_relations as
  select r.id, r.project_id, r.related_project_id, r.sort_order
  from public.project_relations r
  join public.projects p on p.id = r.project_id
  join public.projects rp on rp.id = r.related_project_id
  where p.publication_status = 'published'
    and rp.publication_status = 'published';

grant select on public.public_project_relations to anon, authenticated;
