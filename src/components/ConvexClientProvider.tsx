"use client";

import { ReactNode } from "react";
import { ConvexProvider, ConvexReactClient } from "convex/react";
import { ConvexProviderWithClerk } from "convex/react-clerk";
import { useAuth } from "@clerk/nextjs";
import { CONVEX_URL, HAS_CLERK } from "@/lib/publicConfig";

// Single Convex client for the whole app. The deployment URL is safe to
// expose. With Clerk configured, auth is bridged so Convex functions can read
// the signed-in identity via ctx.auth.getUserIdentity(); without it (preview
// builds) the public site runs on a plain, anonymous client.
const convex = new ConvexReactClient(CONVEX_URL);

export function ConvexClientProvider({ children }: { children: ReactNode }) {
  if (!HAS_CLERK) return <ConvexProvider client={convex}>{children}</ConvexProvider>;
  return (
    <ConvexProviderWithClerk client={convex} useAuth={useAuth}>
      {children}
    </ConvexProviderWithClerk>
  );
}
