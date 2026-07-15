import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { fetchLatestPosts } from "@/lib/aim-queries";
import { SwipeDeck } from "@/components/SwipeDeck";

export const Route = createFileRoute("/")({
  component: HomePage,
});

function HomePage() {
  const latest = useQuery({
    queryKey: ["latest", 30],
    queryFn: () => fetchLatestPosts(30),
  });

  if (latest.isLoading) {
    return (
      <div className="px-5 pt-6 space-y-4">
        <div className="aspect-[16/10] rounded-2xl bg-muted animate-pulse" />
        <div className="h-5 w-3/4 bg-muted rounded animate-pulse" />
        <div className="h-4 w-full bg-muted rounded animate-pulse" />
        <div className="h-4 w-5/6 bg-muted rounded animate-pulse" />
        <div className="h-4 w-4/6 bg-muted rounded animate-pulse" />
      </div>
    );
  }

  if (!latest.data || latest.data.length === 0) {
    return (
      <div className="px-6 py-16 text-center">
        <p className="text-sm text-muted-foreground">No stories available right now.</p>
      </div>
    );
  }

  return <SwipeDeck posts={latest.data} />;
}
