import { isSupabaseConfigured, supabaseAnonKey, supabaseUrl } from "./config";

// For pages that anyone can open. The Supabase package is as big as a third of all the scripts of such a page, so
// they leave it out: a visitor's question goes straight to the database, and the package is only loaded for someone
// who is signed in.

/** One request as a visitor, the same as the Supabase package sends it: `path` is "rpc/<function>" or a table. */
export async function askAsVisitor(path: string, body: Record<string, unknown>): Promise<{ data: unknown; error: { code: string } | null }> {
  if (!isSupabaseConfigured()) return { data: null, error: { code: "not set up" } };
  const answer = await fetch(`${supabaseUrl}/rest/v1/${path}`, {
    method: "POST",
    headers: { apikey: supabaseAnonKey, Authorization: `Bearer ${supabaseAnonKey}`, "Content-Type": "application/json", "Content-Profile": "public" },
    body: JSON.stringify(body),
  });
  const text = await answer.text(), data = text ? JSON.parse(text) : null;
  return answer.ok ? { data, error: null } : { data: null, error: { code: String(data?.code ?? answer.status) } };
}

/** Does this browser hold a sign-in? The cookie is the one src/proxy.ts keeps fresh. */
export const holdsSignIn = () => /(?:^|;\s*)sb-[^=;]+-auth-token/.test(document.cookie);
