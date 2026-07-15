import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { aimAuth } from "@/integrations/aim/auth-client";
import { fetchBookmarks } from "@/lib/bookmarks";
import { fetchPostsByIds } from "@/lib/aim-queries";
import { PostCard } from "@/components/PostCard";
import { useAuth } from "@/hooks/use-auth";

export const Route = createFileRoute("/bookmarks")({
  beforeLoad: async () => {
    const { data } = await aimAuth.auth.getSession();
    if (!data.session) {
      throw redirect({ to: "/login", search: { redirect: "/bookmarks" } });
    }
  },
  component: BookmarksPage,
});

function BookmarksPage() {
  const { user } = useAuth();
  const bookmarks = useQuery({
    queryKey: ["bookmarks", user?.id],
    queryFn: () => fetchBookmarks(user!.id),
    enabled: !!user,
  });
  const posts = useQuery({
    queryKey: ["bookmark-posts", bookmarks.data?.map((b) => b.post_id).join(",")],
    queryFn: () => fetchPostsByIds(bookmarks.data!.map((b) => b.post_id)),
    enabled: !!bookmarks.data,
  });

  return (
    <div className="px-4 pt-5 pb-4">
      <h1 className="text-2xl font-bold font-serif mb-1">Saved</h1>
      <p className="text-sm text-muted-foreground mb-3">Your reading list</p>

      {(bookmarks.isLoading || posts.isLoading) && (
        <div className="space-y-4 mt-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-24 rounded-lg bg-muted animate-pulse" />
          ))}
        </div>
      )}

      {bookmarks.data && bookmarks.data.length === 0 && (
        <div className="text-center py-16">
          <div className="text-5xl mb-3">🔖</div>
          <p className="text-sm text-muted-foreground">No saved articles yet.</p>
          <Link to="/" className="mt-4 inline-block rounded-full bg-primary text-primary-foreground px-4 py-2 text-sm font-semibold">
            Browse stories
          </Link>
        </div>
      )}

      {posts.data?.map((p) => <PostCard key={p.id} post={p} />)}
    </div>
  );
}
