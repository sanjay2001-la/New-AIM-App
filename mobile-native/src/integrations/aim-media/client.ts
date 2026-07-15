// Read-only Supabase client for the AIM_Media project (events).
import { createClient } from "@supabase/supabase-js";

const URL = "https://bwokbhtnxiewctckffsd.supabase.co";
const KEY =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJ3b2tiaHRueGlld2N0Y2tmZnNkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDc4OTkzNDAsImV4cCI6MjA2MzQ3NTM0MH0.XYVRibc7Qc_G8uoOkzx4iK209YmW2D8O_I5hMsNUm50";

export const aimMediaClient = createClient(URL, KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
});
