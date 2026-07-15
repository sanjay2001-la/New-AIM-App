import { aimMediaClient } from "@/integrations/aim-media/client";

export type EventItem = {
  id: string;
  name: string;
  slug: string;
  description: string;
  start_date: string;
  end_date: string;
  location: string | null;
  website: string | null;
  status: string;
  featured_image: string | null;
  tagline: string | null;
};

const EVENT_FIELDS =
  "id,name,slug,description,start_date,end_date,location,website,status,featured_image,tagline";

export async function fetchEvents(limit = 100): Promise<EventItem[]> {
  const { data, error } = await aimMediaClient
    .from("events")
    .select(EVENT_FIELDS)
    .not("start_date", "is", null)
    .order("start_date", { ascending: false })
    .limit(limit);
  if (error) throw error;
  return (data ?? []) as unknown as EventItem[];
}

export async function fetchEventBySlug(slug: string): Promise<EventItem | null> {
  const { data, error } = await aimMediaClient
    .from("events")
    .select(EVENT_FIELDS)
    .eq("slug", slug)
    .maybeSingle();
  if (error) throw error;
  return (data as unknown as EventItem) ?? null;
}
