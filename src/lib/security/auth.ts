/**
 * Auth context placeholder — replace with real session/token logic when auth
 * is introduced (e.g. NextAuth, Clerk, custom JWT).
 */
export interface AuthContext {
  userId: string;
  organizationId: string;
}

/**
 * Returns the authenticated user context, or null if the request is
 * unauthenticated.  Currently always returns null — all routes are effectively
 * unauthenticated until real auth is wired up.
 */
export async function getAuthContext(): Promise<AuthContext | null> {
  return null;
}

/**
 * Throws a 401-shaped error if the request is unauthenticated.
 * Route handlers should call this and catch the sentinel to return a 401.
 */
export async function requireAuth(): Promise<AuthContext> {
  const ctx = await getAuthContext();
  if (!ctx) {
    throw new AuthRequiredError();
  }
  return ctx;
}

export class AuthRequiredError extends Error {
  readonly status = 401;
  constructor() {
    super("Authentication required");
    this.name = "AuthRequiredError";
  }
}
