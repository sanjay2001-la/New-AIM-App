// Read-only Supabase client for the AIM_Media project (events source).
// Separate from the project's own supabase client (auth + bookmarks)
// and the aim client (content posts).
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const AIM_MEDIA_URL = "https://bwokbhtnxiewctckffsd.supabase.co";
const AIM_MEDIA_PUBLISHABLE_KEY =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJ3b2tiaHRueGlld2N0Y2tmZnNkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDc4OTkzNDAsImV4cCI6MjA2MzQ3NTM0MH0.XYVRibc7Qc_G8uoOkzx4iK209YmW2D8O_I5hMsNUm50";

let _client: SupabaseClient | undefined;

export const aimMediaClient: SupabaseClient = new Proxy({} as SupabaseClient, {
  get(_t, prop, receiver) {
    if (!_client) {
      _client = createClient(AIM_MEDIA_URL, AIM_MEDIA_PUBLISHABLE_KEY, {
        auth: { persistSession: false, autoRefreshToken: false },
      });
    }
    return Reflect.get(_client, prop, receiver);
  },
});
