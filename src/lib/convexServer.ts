import { ConvexHttpClient } from "convex/browser";
import { CONVEX_URL } from "./publicConfig";

// Server-side Convex client for PUBLIC data fetching inside React Server
// Components (cases overview, case detail, home "Selected Work"). It only ever
// calls public queries that return published data, so no auth token is needed.
//
// Admin reads/writes happen on the client via the authenticated ConvexReactClient
// (see ConvexClientProvider) so the Clerk identity flows through.
export function getConvexClient() {
  return new ConvexHttpClient(CONVEX_URL);
}
