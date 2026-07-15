import { aimAuth } from "@/integrations/aim/auth-client";

// AIM's `bookmarks` table stores only a reference (user_id + post_id).
// Post metadata for the saved list is fetched from AIM content via post ids.
export type BookmarkSnapshot = {
  post_id: string;
  title?: string;
  slug?: string | null;
  image_url?: string | null;
  excerpt?: string | null;
};

export async function fetchBookmarks(userId: string) {
  const { data, error } = await aimAuth
    .from("bookmarks")
    .select("id,post_id,created_at")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function addBookmark(userId: string, snap: BookmarkSnapshot) {
  const { error } = await aimAuth
    .from("bookmarks")
    .insert({ user_id: userId, post_id: snap.post_id });
  if (error && !`${error.message}`.toLowerCase().includes("duplicate")) throw error;
}

export async function removeBookmark(userId: string, postId: string) {
  const { error } = await aimAuth
    .from("bookmarks")
    .delete()
    .eq("user_id", userId)
    .eq("post_id", postId);
  if (error) throw error;
}

export async function isBookmarked(userId: string, postId: string) {
  const { data, error } = await aimAuth
    .from("bookmarks")
    .select("id")
    .eq("user_id", userId)
    .eq("post_id", postId)
    .maybeSingle();
  if (error) throw error;
  return !!data;
}
