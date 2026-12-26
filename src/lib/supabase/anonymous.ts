import { createClient } from "@supabase/supabase-js";
import { supabaseAnonKey, supabaseUrl } from "./config";

// For public questions on the server: the blog, its pictures and the sitemap. Falls back to a harmless placeholder, so
// builds without env vars don't crash. Callers already treat failures as "no data".
// Nobody ever signs in with it, so it keeps nothing and doesn't look for a sign-in in the address. Left to itself, the
// package would take one from there and store it. It has its own file, so no page makes a browser load it.
export const supabase = createClient(
  supabaseUrl || "https://placeholder.supabase.co",
  supabaseAnonKey || "placeholder-anon-key",
  { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } }
);
