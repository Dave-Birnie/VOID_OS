import { NextResponse } from "next/server";

// Old cached pages and direct callers cannot create beta records or move
// previously supplied beta contact information into the Kickstarter waitlist.
export async function POST() {
  return NextResponse.json(
    { error: "This signup path has been retired. Get notified when VOID OS launches on Kickstarter.", url: "/kickstarter#waitlist" },
    { status: 410, headers: { "Cache-Control": "no-store" } }
  );
}
