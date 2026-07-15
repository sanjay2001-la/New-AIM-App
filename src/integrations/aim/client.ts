// Read-only Supabase client for the Analytics India Magazine project (content source).
// Separate from the project's own supabase client (which is used for auth + bookmarks).
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const AIM_URL = "https://zdpdvwhvukelzzbzbjvh.supabase.co";
const AIM_PUBLISHABLE_KEY =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpkcGR2d2h2dWtlbHp6YnpianZoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjYxOTQ4NjQsImV4cCI6MjA4MTc3MDg2NH0.5cOa06MPxA-MzuCL-rZf-7nW5xZiXvL36nc2DZ9e4zk";

let _client: SupabaseClient | undefined;

export const aimClient: SupabaseClient = new Proxy({} as SupabaseClient, {
  get(_t, prop, receiver) {
    if (!_client) {
      _client = createClient(AIM_URL, AIM_PUBLISHABLE_KEY, {
        auth: { persistSession: false, autoRefreshToken: false },
      });
    }
    return Reflect.get(_client, prop, receiver);
  },
});
