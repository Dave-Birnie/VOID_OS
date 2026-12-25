import type { Metadata } from "next";

// Made for each visit, so its scripts can carry the code the strict browser rules ask for (src/middleware.ts).
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Dev Journey — Watch-the-Dev Portal",
  description:
    "Build videos and engineering notes from the making of VOID OS, for members with a Dev Pass.",
  alternates: { canonical: "/dev-journey" },
  openGraph: {
    title: "VOID OS Dev Journey — Watch-the-Dev Portal",
    description:
      "Build videos and engineering notes from the making of VOID OS, for members with a Dev Pass.",
    url: "/dev-journey",
    type: "website",
  },
};

export default function DevJourneyLayout({ children }: { children: React.ReactNode }) {
  return children;
}
