import { NextResponse } from "next/server";
import { validateBetaInterest, betaOriginAllowed } from "@/lib/beta-interest";
import { createBetaInterestClient } from "@/lib/beta-interest-server";

export const runtime = "nodejs";
const MAX_BODY = 4096;
function reply(body: { ok?: true; error?: string }, status: number, retryAfter?: string) {
  return NextResponse.json(body, {
    status,
    headers: { "Cache-Control": "no-store", ...(retryAfter ? { "Retry-After": retryAfter } : {}) },
  });
}

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  // The website itself sends a same-origin JSON request; never allow another
  // website to silently submit contact details on someone else's behalf.
  if (!betaOriginAllowed(origin, request.url, request.headers.get("host"), process.env.NEXT_PUBLIC_SITE_URL)) return reply({ error: "Invalid request origin." }, 403);
  if (!request.headers.get("content-type")?.toLowerCase().startsWith("application/json")) return reply({ error: "Invalid form." }, 415);
  const declared = Number(request.headers.get("content-length") ?? "0");
  if (!Number.isFinite(declared) || declared < 0 || declared > MAX_BODY) return reply({ error: "The form is too large." }, 413);

  let form: unknown;
  try {
    const text = await request.text();
    if (Buffer.byteLength(text, "utf8") > MAX_BODY) return reply({ error: "The form is too large." }, 413);
    form = JSON.parse(text);
  } catch {
    return reply({ error: "Invalid form." }, 400);
  }
  const parsed = validateBetaInterest(form);
  if (!parsed.ok) return reply({ error: parsed.error }, 400);

  try {
    const client = createBetaInterestClient();
    if (!client) return reply({ error: "Beta interest signup is not open yet. Please check back when we are ready." }, 503);
    const { value } = parsed;
    const { data, error } = await client.rpc("register_void_beta_interest", {
      p_email: value.email,
      p_name: value.name,
      p_install_environment: value.installEnvironment,
      p_consent_version: value.consentVersion,
      p_consent: true,
      p_website: "",
    }).abortSignal(AbortSignal.timeout(10000));

    // Duplicates intentionally return exactly the same response, without
    // exposing email addresses, existing enrollment, a count or admin details.
    if (!error && data === "accepted") return reply({ ok: true }, 200);
    if (!error && data === "invalid") return reply({ error: "Please check the details and confirm beta contact consent." }, 400);
    if (!error && data === "rate_limited") return reply({ error: "Too many attempts. Please come back later." }, 429, "3600");
    return reply({ error: "We could not register your interest. Please try again later." }, 503);
  } catch {
    return reply({ error: "We could not register your interest. Please try again later." }, 503);
  }
}

