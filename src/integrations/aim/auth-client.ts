// Browser auth client for the Analytics India Magazine (AIM) backend.
// This app authenticates users AGAINST AIM so accounts are shared between the
// two products. Unlike `./client` (read-only content, no session), this client
// persists the session and is used for sign in / sign up / sign out and for
// user-scoped writes such as bookmarks.
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const AIM_URL = "https://zdpdvwhvukelzzbzbjvh.supabase.co";
const AIM_PUBLISHABLE_KEY =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpkcGR2d2h2dWtlbHp6YnpianZoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjYxOTQ4NjQsImV4cCI6MjA4MTc3MDg2NH0.5cOa06MPxA-MzuCL-rZf-7nW5xZiXvL36nc2DZ9e4zk";

let _client: SupabaseClient | undefined;

function createAimAuthClient() {
  return createClient(AIM_URL, AIM_PUBLISHABLE_KEY, {
    auth: {
      // Use a distinct storage key so the AIM session never collides with the
      // local Lovable Cloud client's session.
      storageKey: "aim-auth",
      storage: typeof window !== "undefined" ? window.localStorage : undefined,
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
    },
  });
}

// Lazy proxy so it is safe to import during SSR without touching localStorage.
export const aimAuth: SupabaseClient = new Proxy({} as SupabaseClient, {
  get(_t, prop, receiver) {
    if (!_client) _client = createAimAuthClient();
    return Reflect.get(_client, prop, receiver);
  },
});
