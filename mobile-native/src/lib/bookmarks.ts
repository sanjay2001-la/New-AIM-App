import { aimAuth } from "@/integrations/aim/auth-client";

export async function fetchBookmarks(userId: string) {
  const { data, error } = await aimAuth
    .from("bookmarks")
    .select("id,post_id,created_at")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function addBookmark(userId: string, postId: string) {
  const { error } = await aimAuth
    .from("bookmarks")
    .insert({ user_id: userId, post_id: postId });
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
