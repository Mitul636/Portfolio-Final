create table public.now_entries (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  summary text not null,
  category text not null default 'focus',
  status text not null default 'current' check (status in ('current', 'upcoming', 'archived')),
  sort_order integer not null default 0,
  publication_status public.publication_status not null default 'draft',
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.notes (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  summary text not null default '',
  body text not null default '',
  tags text[] not null default '{}',
  reading_time_minutes integer check (reading_time_minutes is null or reading_time_minutes > 0),
  publication_status public.publication_status not null default 'draft',
  published_at timestamptz,
  seo_title text,
  seo_description text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger now_entries_set_updated_at before update on public.now_entries for each row execute function public.set_updated_at();
create trigger notes_set_updated_at before update on public.notes for each row execute function public.set_updated_at();
create trigger notes_set_published_at before insert or update of publication_status on public.notes for each row execute function public.set_published_at();

create index now_entries_publication_order on public.now_entries(publication_status, sort_order);
create index notes_publication_published on public.notes(publication_status, published_at desc);

alter table public.now_entries enable row level security;
alter table public.notes enable row level security;

create policy now_entries_owner_all on public.now_entries for all using (public.is_admin_owner()) with check (public.is_admin_owner());
create policy notes_owner_all on public.notes for all using (public.is_admin_owner()) with check (public.is_admin_owner());

create view public.public_now_entries as
  select id, title, summary, category, status, sort_order, published_at
  from public.now_entries
  where publication_status = 'published';

create view public.public_notes as
  select id, title, slug, summary, body, tags, reading_time_minutes, published_at, seo_title, seo_description
  from public.notes
  where publication_status = 'published';

grant select on public.public_now_entries to anon, authenticated;
grant select on public.public_notes to anon, authenticated;
