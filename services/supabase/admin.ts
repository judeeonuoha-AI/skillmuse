import "server-only";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database.types";

/**
 * Service-role Supabase client. Bypasses Row Level Security entirely.
 *
 * ONLY use this from trusted server-only contexts that don't run on behalf of
 * a specific browser request: the Paystack webhook route and the daily cron
 * route. Never import this into a Server Action that a user directly triggers
 * without re-validating authorization yourself first, and never expose the
 * service-role key to the client.
 */
export function createAdminClient() {
  return createSupabaseClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    },
  );
}
