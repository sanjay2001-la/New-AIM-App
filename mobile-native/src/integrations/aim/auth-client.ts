// Auth client for AIM backend, with AsyncStorage session persistence.
import { createClient } from "@supabase/supabase-js";
import AsyncStorage from "@react-native-async-storage/async-storage";

const AIM_URL = "https://zdpdvwhvukelzzbzbjvh.supabase.co";
const AIM_PUBLISHABLE_KEY =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpkcGR2d2h2dWtlbHp6YnpianZoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjYxOTQ4NjQsImV4cCI6MjA4MTc3MDg2NH0.5cOa06MPxA-MzuCL-rZf-7nW5xZiXvL36nc2DZ9e4zk";

export const aimAuth = createClient(AIM_URL, AIM_PUBLISHABLE_KEY, {
  auth: {
    storage: AsyncStorage,
    storageKey: "aim-auth",
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: false,
  },
});
