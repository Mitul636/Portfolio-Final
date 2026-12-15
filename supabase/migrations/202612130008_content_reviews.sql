create table public.content_reviews (
  id uuid primary key default gen_random_uuid(),
  module_slug text not null,
  record_id uuid not null,
  reviewed_at timestamptz not null default now(),
  reviewed_by uuid references public.admin_users(id) on delete set null,
  note text,
  unique (module_slug, record_id)
);

create index content_reviews_module on public.content_reviews(module_slug);

alter table public.content_reviews enable row level security;

create policy content_reviews_owner_all on public.content_reviews
  for all
  using (public.is_admin_owner())
  with check (public.is_admin_owner());
