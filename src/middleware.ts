import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import {
  supabaseUrl,
  supabaseAnonKey,
  isSupabaseConfigured,
} from "@/lib/supabase/config";
import { MADE_PER_VISIT, THEME_SCRIPT, browserRules } from "@/lib/security-headers";

type CookieToSet = { name: string; value: string; options: CookieOptions };

const STRICT = new RegExp(`^/(?:${MADE_PER_VISIT.join("|")})$`);

// Runs before every page that is made for each visit. Sends the strict browser
// rules with it, gates the member area (admin backend + logged-in-only pages)
// and keeps the auth session fresh. Admin role is checked in the /admin layout;
// here we only enforce "signed in". Mirrors the 3amCEO backend pattern.
export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // The code for this visit. Next.js reads it from the rules on the request and
  // puts it on the scripts it writes into the page; the browser reads it from the
  // rules on the answer, and runs no other script written into the page. An address
  // without a page shows "page not found", which is built in advance and has no code.
  const rules = browserRules(
    STRICT.test(pathname)
      ? `'nonce-${btoa(crypto.randomUUID())}' ${THEME_SCRIPT}`
      : "'unsafe-inline'"
  );
  const pass = () => {
    const headers = new Headers(request.headers);
    headers.set("Content-Security-Policy", rules);
    const response = NextResponse.next({ request: { headers } });
    response.headers.set("Content-Security-Policy", rules);
    return response;
  };

  // Pages that require a logged-in account (any member). Community Chat and the
  // Dev Journey portal are member-only; /admin additionally requires admin role.
  const requiresAuth =
    pathname.startsWith("/admin") ||
    pathname.startsWith("/dashboard") ||
    pathname.startsWith("/community-chat") ||
    pathname.startsWith("/dev-journey");

  // Backend not wired up yet: keep public pages working, park gated pages.
  if (!isSupabaseConfigured()) {
    if (requiresAuth) {
      return NextResponse.redirect(new URL("/login", request.url));
    }
    return pass();
  }

  // Open to everyone: nobody's session to look up.
  if (!requiresAuth && pathname !== "/login") return pass();

  let response = pass();

  const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet: CookieToSet[]) {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value)
        );
        response = pass();
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options)
        );
      },
    },
  });

  // Refresh the session token if expired. Do not remove: Server Components
  // cannot write cookies, so this is where refreshed tokens get persisted.
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (requiresAuth && !user) {
    const url = new URL("/login", request.url);
    url.searchParams.set("next", pathname);
    return NextResponse.redirect(url);
  }

  if (pathname === "/login" && user) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return response;
}

// Every page in MADE_PER_VISIT (src/lib/security-headers.js), and everything below the member and admin pages.
// A part that changes is written ":path*": Next.js misreads a plain ":name" at the end.
export const config = {
  matcher: [
    "/admin/:path*",
    "/beta",
    "/community-chat/:path*",
    "/dashboard/:path*",
    "/dev-journey/:path*",
    "/leaderboard",
    "/login",
    "/u/:path*",
  ],
};
