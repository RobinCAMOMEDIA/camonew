// Public configuration with fallbacks, so a preview deployment builds and
// shows the public site even before its environment variables are set.
// Both values are public by nature (they end up in the browser bundle).

// The Convex deployment URL. Without the env var the site talks to the
// current development deployment.
export const CONVEX_URL =
  process.env.NEXT_PUBLIC_CONVEX_URL || "https://resilient-capybara-704.convex.cloud";

// Clerk (login for /admin) is only wired up when its key is present. Without
// it the public pages work and /admin is simply not available.
export const HAS_CLERK = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);
