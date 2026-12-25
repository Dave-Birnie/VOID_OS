"use client";

import { useEffect, useState } from "react";
import type { UserProfile } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { holdsSignIn } from "@/lib/supabase/visitor";

type Supabase = ReturnType<typeof import("@/lib/supabase/client").createBrowserSupabase>;

const PROFILE_COLUMNS =
  "id, email, full_name, role, has_dev_pass, ai_subscription_active, monthly_token_limit, monthly_tokens_used, extra_token_credits";

// Client-side hook for reading the logged-in user's profile in Client
// Components. Replaces the old localStorage demo state with the real Supabase
// session, and stays in sync via onAuthStateChange. Used on pages anyone can
// open, so the Supabase package is only loaded when there is a session to read.
export function useSessionProfile() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isSupabaseConfigured() || !holdsSignIn()) {
      setLoading(false);
      return;
    }

    let active = true;
    let stop = () => {};

    async function start() {
      const { createBrowserSupabase } = await import("@/lib/supabase/client");
      if (!active) return;
      const supabase = createBrowserSupabase();
      load(supabase);
      const {
        data: { subscription },
      } = supabase.auth.onAuthStateChange(() => load(supabase));
      stop = () => subscription.unsubscribe();
    }

    async function load(supabase: Supabase) {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!active) return;

      if (!user) {
        setProfile(null);
        setLoading(false);
        return;
      }

      const { data } = await supabase
        .from("profiles")
        .select(PROFILE_COLUMNS)
        .eq("id", user.id)
        .single();
      if (!active) return;

      setProfile((data as UserProfile) ?? null);
      setLoading(false);
    }

    start().catch(() => setLoading(false));
    return () => {
      active = false;
      stop();
    };
  }, []);

  return { profile, loading };
}
