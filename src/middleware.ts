import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import { NextResponse, type NextRequest } from "next/server";

// All /admin routes (and the API used by the dashboard) require authentication.
// NOTE: This is the FIRST line of defense only. Fine-grained "is this user an
// approved admin" authorization is ALSO enforced:
//   1. in the server component `src/app/admin/layout.tsx` (email allowlist), and
//   2. inside every Convex mutation/query via `requireAdmin()`.
// Never rely on hiding pages in the client alone.
const isAdminRoute = createRouteMatcher(["/admin(.*)"]);

const withClerk = clerkMiddleware(async (auth, req) => {
  if (isAdminRoute(req)) {
    const { userId } = await auth();
    if (!userId) {
      // Not signed in -> bounce to sign-in and come back to the requested page.
      const signInUrl = new URL("/sign-in", req.url);
      signInUrl.searchParams.set("redirect_url", req.nextUrl.pathname);
      return NextResponse.redirect(signInUrl);
    }
  }

  return noindexPreview(req);
});

// Keep the temporary *.vercel.app URLs out of Google (avoids duplicate
// content vs. the real domain). This auto-lifts once the site is served from
// the real custom domain (which does not end in ".vercel.app").
function noindexPreview(req: NextRequest) {
  const host = req.headers.get("host") ?? "";
  if (host.endsWith(".vercel.app")) {
    const res = NextResponse.next();
    res.headers.set("X-Robots-Tag", "noindex, nofollow");
    return res;
  }
}

// Without Clerk keys (preview builds) /admin is not reachable at all.
function withoutClerk(req: NextRequest) {
  if (isAdminRoute(req)) return NextResponse.redirect(new URL("/", req.url));
  return noindexPreview(req);
}

export default process.env.CLERK_SECRET_KEY && process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY
  ? withClerk
  : withoutClerk;

export const config = {
  matcher: [
    // Skip Next.js internals and all static files, unless found in search params
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest|mp4)).*)",
    // Always run for API routes
    "/(api|trpc)(.*)",
  ],
};
