"use client";

import { Header } from "@/components/Header";
import { useSessionProfile } from "@/lib/useSessionProfile";

export function MarketingHeader() {
  const { profile } = useSessionProfile();
  return <Header mode="developer" user={profile} />;
}

