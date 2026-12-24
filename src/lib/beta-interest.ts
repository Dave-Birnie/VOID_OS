// Beta interest is a separate purpose from the existing Kickstarter waitlist.
export const BETA_CONTACT_CONSENT = "beta-contact-v1";
export const BETA_ENVIRONMENTS = [
  { value: "shared-hosting", label: "PHP shared hosting (e.g. Hostinger)" },
  { value: "local", label: "Local PHP/MySQL setup" },
  { value: "vps", label: "VPS or another web host" },
  { value: "unsure", label: "Not sure yet" },
] as const;

export interface BetaInterest {
  email: string;
  name: string | null;
  installEnvironment: typeof BETA_ENVIRONMENTS[number]["value"] | null;
  consentVersion: typeof BETA_CONTACT_CONSENT;
}

type Validation = { ok: true; value: BetaInterest } | { ok: false; error: string };

export function validateBetaInterest(body: unknown): Validation {
  if (!body || typeof body !== "object" || Array.isArray(body)) return { ok: false, error: "Invalid form." };
  const fields = body as Record<string, unknown>;
  // A hidden field catches basic automated form filling. Never silently report a signup.
  if (typeof fields.website !== "string" || fields.website !== "") return { ok: false, error: "Unable to submit this form." };
  if (fields.consent !== true || fields.consentVersion !== BETA_CONTACT_CONSENT) {
    return { ok: false, error: "Please confirm that we may contact you about beta testing." };
  }

  const email = typeof fields.email === "string" ? fields.email.trim().toLowerCase() : "";
  if (email.length < 6 || email.length > 254 || /[\u0000-\u001f\u007f]/.test(email) || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { ok: false, error: "Enter a valid email address." };
  }
  const name = typeof fields.name === "string" ? fields.name.trim() : "";
  if (name.length > 80 || /[\u0000-\u001f\u007f]/.test(name)) return { ok: false, error: "Keep your name to 80 characters or fewer." };
  const environment = fields.installEnvironment;
  if (environment !== "" && !BETA_ENVIRONMENTS.some((item) => item.value === environment)) {
    return { ok: false, error: "Choose a listed installation environment." };
  }
  return { ok: true, value: { email, name: name || null, installEnvironment: (environment || null) as BetaInterest["installEnvironment"], consentVersion: BETA_CONTACT_CONSENT } };
}



// Next's internal request URL may use localhost behind a reverse proxy.
// Accept an exact request/canonical site origin or a narrowly scoped loopback
// Host fallback for local development. Never trust forwarded origin headers.
export function betaOriginAllowed(origin: string | null, requestUrl: string, host: string | null, canonicalSiteUrl?: string): boolean {
  if (!origin) return true;
  try {
    const source = new URL(origin);
    const target = new URL(requestUrl);
    const localHosts = ["localhost", "127.0.0.1", "[::1]"];
    const sourceIsLocal = localHosts.includes(source.hostname);
    if (source.origin !== origin) return false;
    if (source.protocol !== "https:" && !(source.protocol === "http:" && sourceIsLocal)) return false;
    if (source.origin === target.origin) return true;
    if (canonicalSiteUrl) {
      try { if (source.origin === new URL(canonicalSiteUrl).origin) return true; } catch { /* invalid config cannot grant access */ }
    }
    const targetIsLocal = [...localHosts, "0.0.0.0"].includes(target.hostname);
    return Boolean(sourceIsLocal && targetIsLocal && host && source.host.toLowerCase() === host.trim().toLowerCase());
  } catch {
    return false;
  }
}
