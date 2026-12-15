import "server-only";

import { z } from "zod";

const serverSupabaseSchema = z.object({
  NEXT_PUBLIC_SUPABASE_URL: z.url(),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().min(1),
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1),
  ADMIN_OWNER_EMAIL: z.email(),
  SUPABASE_STORAGE_PUBLIC_BUCKET: z.string().min(1).default("portfolio-public"),
  SUPABASE_STORAGE_PRIVATE_BUCKET: z.string().min(1).default("portfolio-private"),
});

export interface ServerSupabaseEnv {
  NEXT_PUBLIC_SUPABASE_URL: string;
  NEXT_PUBLIC_SUPABASE_ANON_KEY: string;
  SUPABASE_SERVICE_ROLE_KEY: string;
  ADMIN_OWNER_EMAIL: string;
  SUPABASE_STORAGE_PUBLIC_BUCKET: string;
  SUPABASE_STORAGE_PRIVATE_BUCKET: string;
}

export function getServerSupabaseEnv(): ServerSupabaseEnv | null {
  const result = serverSupabaseSchema.safeParse({
    NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY,
    ADMIN_OWNER_EMAIL: process.env.ADMIN_OWNER_EMAIL,
    SUPABASE_STORAGE_PUBLIC_BUCKET: process.env.SUPABASE_STORAGE_PUBLIC_BUCKET,
    SUPABASE_STORAGE_PRIVATE_BUCKET: process.env.SUPABASE_STORAGE_PRIVATE_BUCKET,
  });

  return result.success ? result.data : null;
}
