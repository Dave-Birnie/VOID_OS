import "server-only";
import { createClient } from "@supabase/supabase-js";
import { supabaseUrl, supabaseAnonKey, isSupabaseConfigured } from "@/lib/supabase/config";

// This uses only the existing public anon role, not a service-role credential.
// Database grants, validation and rate limits enforce the separate beta boundary.
export function createBetaInterestClient() {
  if (!isSupabaseConfigured()) return null;
  return createClient(supabaseUrl, supabaseAnonKey, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    // Do not cache an availability result or an intake response. A paused or
    // missing migration must never display a stale open state.
    global: { fetch: (input, init) => fetch(input, { ...init, cache: "no-store" }) },
  });
}

// Availability comes from an RPC created transactionally with the migration.
// If migration/config is absent or the database is unreachable, fail closed.
export async function betaInterestEnabled(): Promise<boolean> {
  try {
    const client = createBetaInterestClient();
    if (!client) return false;
    const { data, error } = await client.rpc("void_beta_interest_available").abortSignal(AbortSignal.timeout(5000));
    return !error && data === true;
  } catch {
    return false;
  }
}

