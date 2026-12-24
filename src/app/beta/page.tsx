import { redirect } from "next/navigation";

// Preserve old links without collecting a second consent or signup.
export const dynamic = "force-dynamic";

export default function LegacyBetaPage() {
  redirect("/kickstarter#waitlist");
}
