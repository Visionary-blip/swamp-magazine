// One list of admin paths so the proxy, the guard, the nav, and the redirects
// can never drift apart -- a typo in any one of them is either a lockout or an
// open door. Pure constants on purpose: the proxy imports this, so it must not
// pull `server-only` or env into the request path.

export const adminRoutes = {
  dashboard: "/admin",
  signIn: "/admin/sign-in",
  callback: "/admin/auth/callback",
  signOut: "/admin/auth/sign-out",
  subscribers: "/admin/subscribers",
  subscribersExport: "/admin/subscribers/export",
  products: "/admin/products",
  slots: "/admin/slots",
  orders: "/admin/orders",
} as const;

// Stork, the founder's purchase log, is its own page behind the same sign-in.
export const storkPath = "/stork";
export const toolsPath = "/tools";

// Where a Google round trip goes back to when it did not start at the admin.
// Kept in a cookie rather than a query on the callback URL, which Supabase only
// honours if it is on the project's list of redirect URLs.
export const returnCookie = "sign-in-return";
export const returnPaths = { stork: storkPath, tools: toolsPath } as const;
export type SignInDestination = keyof typeof returnPaths;

export function isSignInDestination(
  value: unknown,
): value is SignInDestination {
  return value === "stork" || value === "tools";
}

// Reachable while signed out. The Google round trip dies if the callback is
// behind the same redirect as everything else.
export const publicAdminPrefixes = [adminRoutes.signIn, "/admin/auth"] as const;

export function isPublicAdminPath(pathname: string): boolean {
  return publicAdminPrefixes.some((prefix) => pathname.startsWith(prefix));
}
