import type { Metadata } from "next";
import { PasswordForm } from "./PasswordForm";

// Made for each visit, so its scripts can carry the code the strict browser rules ask for (src/proxy.ts).
export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Your password", robots: { index: false } };

export default function PasswordPage() {
  return <PasswordForm />;
}
