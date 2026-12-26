import { createBrowserClient } from "@supabase/ssr";
import { supabaseUrl, supabaseAnonKey } from "./config";

// Browser client used inside Client Components for the real auth session
// (sign in / sign up / sign out and reading the logged-in user). Cookie-based
// so it stays in sync with the server session refreshed by src/proxy.ts.
export function createBrowserSupabase() {
  return createBrowserClient(supabaseUrl, supabaseAnonKey);
}

export interface UserProfile {
  id: string;
  email: string;
  full_name: string;
  role: "user" | "admin";
  has_dev_pass: boolean;
  ai_subscription_active: boolean;
  monthly_token_limit: number;
  monthly_tokens_used: number;
  extra_token_credits: number;
  avatar_url?: string | null;
  handle?: string | null;
  is_founding_backer?: boolean;
  early_access?: boolean;
}

export interface ChatTranscript {
  id: string;
  session_id: string;
  visitor_email?: string;
  messages: { sender: "user" | "gideon"; text: string; time: string }[];
  summary?: string;
  pinch_points?: string[];
  created_at: string;
}

export interface DevlogEntry {
  id: string;
  title: string;
  slug: string;
  content_md: string;
  youtube_url?: string;
  is_locked: boolean;
  created_at: string;
}

export interface CommunityMessage {
  id: string;
  user_name: string;
  message: string;
  is_admin_reply: boolean;
  created_at: string;
}

export interface Shoutout {
  id: string;
  title: string;
  message: string;
  target_group: string;
  created_at: string;
}
