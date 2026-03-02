import { createClient } from "@supabase/supabase-js";

/**
 * Creates a Supabase admin client with elevated privileges
 * Only use this for server-side operations that require bypassing RLS
 * NEVER expose this client to the browser
 */
export function createAdminClient() {
  return createClient(
    process.env["NEXT_PUBLIC_SUPABASE_URL"]!,
    process.env["SUPABASE_SECRET_KEY"]!,
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    }
  );
}
