import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { applyMigrations, createTestDatabase, listMigrationFiles } from "@/tests/helpers/pglite";

let database: PGlite;

beforeAll(async () => {
  database = await createTestDatabase();
  await applyMigrations(database);
}, 120000);

afterAll(async () => {
  await database?.close();
});

describe("database migrations", () => {
  it("applies every migration file in order", async () => {
    const files = await listMigrationFiles();

    expect(files.length).toBeGreaterThanOrEqual(10);
    expect(files[0]).toContain("initial_schema");
    expect(files.some((file) => file.includes("service_role_grants"))).toBe(true);
    expect(files[files.length - 1]).toContain("profile_avatar_url");
  });

  it("exposes the avatar columns through the public profile view", async () => {
    const { rows } = await database.query<{ column_name: string }>(
      "select column_name from information_schema.columns where table_schema = 'public' and table_name = 'public_profiles' order by column_name",
    );
    const names = rows.map((row) => row.column_name);

    expect(names).toContain("avatar_media_id");
    expect(names).toContain("avatar_url");
  });

  it("creates the public views used by the site", async () => {
    const { rows } = await database.query<{ table_name: string }>(
      "select table_name from information_schema.views where table_schema = 'public' and table_name like 'public_%' order by table_name",
    );
    const names = rows.map((row) => row.table_name);

    expect(names).toContain("public_projects");
    expect(names).toContain("public_notes");
    expect(names).toContain("public_now_entries");
    expect(names).toContain("public_project_changelog");
    expect(names).toContain("public_resumes");
  });

  it("enables row level security on content tables", async () => {
    const { rows } = await database.query<{ tablename: string; rowsecurity: boolean }>(
      "select tablename, rowsecurity from pg_tables where schemaname = 'public' and tablename in ('projects', 'media', 'contact_messages', 'notes', 'project_changelog') order by tablename",
    );

    expect(rows.length).toBe(5);
    expect(rows.every((row) => row.rowsecurity)).toBe(true);
  });

  it("creates both storage buckets with the expected visibility", async () => {
    const { rows } = await database.query<{ id: string; public: boolean }>(
      "select id, public from storage.buckets order by id",
    );

    expect(rows).toEqual([
      { id: "portfolio-private", public: false },
      { id: "portfolio-public", public: true },
    ]);
  });
});

describe("publication visibility", () => {
  it("keeps seeded drafts out of the public views", async () => {
    const { rows: drafts } = await database.query<{ count: string }>(
      "select count(*)::text as count from public.projects",
    );
    const { rows: published } = await database.query<{ count: string }>(
      "select count(*)::text as count from public.public_projects",
    );

    expect(Number(drafts[0].count)).toBeGreaterThan(0);
    expect(Number(published[0].count)).toBe(0);
  });

  it("exposes a project only after it is published", async () => {
    const projectId = "11111111-1111-4111-8111-111111111111";
    await database.query(
      `insert into public.projects (id, title, slug, summary, status, publication_status)
       values ($1, 'Published project', 'published-project', 'A published project summary', 'completed', 'published')`,
      [projectId],
    );

    const { rows } = await database.query<{ id: string }>(
      "select id from public.public_projects where id = $1",
      [projectId],
    );

    expect(rows).toHaveLength(1);

    await database.query("update public.projects set publication_status = 'draft' where id = $1", [projectId]);
    const { rows: hidden } = await database.query<{ id: string }>(
      "select id from public.public_projects where id = $1",
      [projectId],
    );

    expect(hidden).toHaveLength(0);
  });

  it("hides unpublished changelog and now entries", async () => {
    const projectId = "33333333-3333-4333-8333-333333333333";
    await database.query(
      `insert into public.projects (id, title, slug, summary, status, publication_status)
       values ($1, 'Timeline project', 'timeline-project', 'Summary', 'in_progress', 'published')`,
      [projectId],
    );
    await database.query(
      `insert into public.project_changelog (id, project_id, title, kind, publication_status)
       values ('44444444-4444-4444-8444-444444444444', $1, 'Private learning', 'learning', 'draft')`,
      [projectId],
    );
    await database.query(
      `insert into public.now_entries (id, title, summary, publication_status)
       values ('55555555-5555-4555-8555-555555555555', 'Private focus', 'Summary', 'draft')`,
    );

    const { rows: changelog } = await database.query<{ count: string }>(
      "select count(*)::text as count from public.public_project_changelog",
    );
    const { rows: now } = await database.query<{ count: string }>(
      "select count(*)::text as count from public.public_now_entries",
    );

    expect(Number(changelog[0].count)).toBe(0);
    expect(Number(now[0].count)).toBe(0);
  });

  it("blocks direct anonymous reads of base tables", async () => {
    await database.exec("set role anon");

    let blocked = false;

    try {
      await database.query("select * from public.projects");
    } catch {
      blocked = true;
    }

    await database.exec("reset role");

    expect(blocked).toBe(true);
  });
});

describe("service role permissions", () => {
  it("grants data access on every application table", async () => {
    const { rows } = await database.query<{
      table_name: string;
      can_select: boolean;
      can_insert: boolean;
      can_update: boolean;
      can_delete: boolean;
    }>(
      `select c.relname as table_name,
              has_table_privilege('service_role', c.oid, 'select') as can_select,
              has_table_privilege('service_role', c.oid, 'insert') as can_insert,
              has_table_privilege('service_role', c.oid, 'update') as can_update,
              has_table_privilege('service_role', c.oid, 'delete') as can_delete
       from pg_class c
       join pg_namespace n on n.oid = c.relnamespace
       where n.nspname = 'public' and c.relkind = 'r'
       order by c.relname`,
    );

    expect(rows.map((row) => row.table_name).sort()).toEqual(
      [
        "admin_users",
        "achievements",
        "certifications",
        "contact_messages",
        "content_reviews",
        "education",
        "experience",
        "focus_areas",
        "media",
        "notes",
        "now_entries",
        "organizations",
        "profile_links",
        "profiles",
        "project_categories",
        "project_category_links",
        "project_changelog",
        "project_features",
        "project_links",
        "project_media",
        "project_relations",
        "project_skills",
        "projects",
        "resumes",
        "site_settings",
        "skill_categories",
        "skills",
      ].sort(),
    );
    expect(
      rows.every((row) => row.can_select && row.can_insert && row.can_update && row.can_delete),
    ).toBe(true);
  });

  it("keeps public role access limited to the public views", async () => {
    const { rows } = await database.query<{
      can_select_view: boolean;
      can_select_table: boolean;
      can_insert_table: boolean;
    }>(
      `select has_table_privilege('anon', 'public.public_projects', 'select') as can_select_view,
              has_table_privilege('anon', 'public.projects', 'select') as can_select_table,
              has_table_privilege('authenticated', 'public.content_reviews', 'insert') as can_insert_table`,
    );

    expect(rows[0].can_select_view).toBe(true);
    expect(rows[0].can_select_table).toBe(false);
    expect(rows[0].can_insert_table).toBe(false);
  });

  it("does not grant service role access to the public views", async () => {
    const { rows } = await database.query<{ can_select: boolean }>(
      "select has_table_privilege('service_role', 'public.public_projects', 'select') as can_select",
    );

    expect(rows[0].can_select).toBe(false);
  });

  it("allows the service role to write base tables", async () => {
    const projectId = "77777777-7777-4777-8777-777777777777";
    await database.exec("set role service_role");

    await database.query(
      `insert into public.projects (id, title, slug, summary, status, publication_status)
       values ($1, 'Service role project', 'service-role-project', 'Summary', 'completed', 'draft')`,
      [projectId],
    );

    const { rows } = await database.query<{ id: string }>(
      "select id from public.projects where id = $1",
      [projectId],
    );

    await database.exec("reset role");

    expect(rows).toHaveLength(1);
  });

  it("applies service role privileges to tables created by future migrations", async () => {
    await database.exec(
      "create table public.default_acl_probe (id uuid primary key default gen_random_uuid())",
    );

    const { rows } = await database.query<{ can_select: boolean; can_insert: boolean }>(
      `select has_table_privilege('service_role', 'public.default_acl_probe', 'select') as can_select,
              has_table_privilege('service_role', 'public.default_acl_probe', 'insert') as can_insert`,
    );

    expect(rows[0].can_select).toBe(true);
    expect(rows[0].can_insert).toBe(true);
  });
});

describe("content review workflow", () => {
  it("keeps one review record per module and record", async () => {
    const recordId = "66666666-6666-4666-8666-666666666666";
    await database.query(
      `insert into public.content_reviews (module_slug, record_id, reviewed_at)
       values ('projects', $1, now())`,
      [recordId],
    );
    await database.query(
      `update public.content_reviews set reviewed_at = now() where module_slug = 'projects' and record_id = $1`,
      [recordId],
    );

    const { rows } = await database.query<{ count: string }>(
      "select count(*)::text as count from public.content_reviews where module_slug = 'projects' and record_id = $1",
      [recordId],
    );

    expect(Number(rows[0].count)).toBe(1);
  });

  it("keeps review rows private from anonymous readers", async () => {
    await database.exec("set role anon");

    let blocked = false;

    try {
      await database.query("select * from public.content_reviews");
    } catch {
      blocked = true;
    }

    await database.exec("reset role");

    expect(blocked).toBe(true);
  });
});
