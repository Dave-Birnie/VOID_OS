// The pages that send people to the sign-in page and want them back afterwards.
const MEMBER_PAGE = /^\/(dashboard|admin|community-chat|dev-journey)(\/[\w-]+)*\/?$/;

// Where to go after signing in. Anyone can put anything in a link to the
// sign-in page, so only our own member pages count. The rest goes to the dashboard.
export function pageAfterSignIn(asked: string | null | undefined): string {
  return typeof asked === "string" && MEMBER_PAGE.test(asked) ? asked : "/dashboard";
}
