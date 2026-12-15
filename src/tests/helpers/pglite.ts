import { readdir, readFile } from "node:fs/promises";
import path from "node:path";

import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";

const migrationsDirectory = path.join(process.cwd(), "supabase", "migrations");

const supabaseShim = `
create schema if not exists auth;
create schema if not exists storage;

do $$
begin
  if not exists (select 1 from pg_roles where rolname = 'anon') then
    create role anon nologin;
  end if;
  if not exists (select 1 from pg_roles where rolname = 'authenticated') then
    create role authenticated nologin;
  end if;
  if not exists (select 1 from pg_roles where rolname = 'service_role') then
    create role service_role nologin bypassrls;
  end if;
end
$$;

create or replace function auth.uid() returns uuid
language sql stable
as $$
  select null::uuid;
$$;

create table if not exists auth.users (
  id uuid primary key default gen_random_uuid(),
  email text,
  created_at timestamptz not null default now()
);

create table if not exists storage.buckets (
  id text primary key,
  name text not null,
  public boolean not null default false,
  file_size_limit bigint,
  allowed_mime_types text[]
);

create table if not exists storage.objects (
  id uuid primary key default gen_random_uuid(),
  bucket_id text not null,
  name text not null,
  owner uuid
);

alter table storage.objects enable row level security;
`;

export async function listMigrationFiles() {
  const files = await readdir(migrationsDirectory);
  return files.filter((file) => file.endsWith(".sql")).sort();
}

export async function readMigration(file: string) {
  return readFile(path.join(migrationsDirectory, file), "utf8");
}

export async function createTestDatabase() {
  const database = await PGlite.create({ extensions: { pgcrypto } });
  await database.exec(supabaseShim);

  return database;
}

export async function applyMigrations(database: PGlite) {
  const files = await listMigrationFiles();

  for (const file of files) {
    await database.exec(await readMigration(file));
  }

  return files;
}
