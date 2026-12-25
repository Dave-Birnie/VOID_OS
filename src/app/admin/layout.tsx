import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AdminShell } from "@/components/admin/Shell";
import { menuNumbers } from "@/lib/admin-menu";
import { getUserAndProfile } from "@/lib/auth";

// Made for each visit, so its scripts can carry the code the strict browser rules ask for (src/proxy.ts).
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: { default: "Admin | VOID OS", template: "%s | VOID OS" },
  description: "VOID OS administration.",
  robots: { index: false, follow: false },
};

// Server-side gate for the entire admin backend. src/proxy.ts guarantees the
// visitor is signed in; here we enforce that their database role is `admin`.
export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, profile } = await getUserAndProfile();
  if (!user) redirect("/login?next=/admin");
  if (profile?.role !== "admin") redirect("/");

  return <AdminShell name={profile.full_name || profile.email || ""} numbers={await menuNumbers()}>{children}</AdminShell>;
}
