import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import { fetchPostsByCategorySlug } from "@/lib/aim-queries";
import { PostCard } from "@/components/PostCard";

export const Route = createFileRoute("/category/$slug")({
  component: CategoryPage,
});

function CategoryPage() {
  const { slug } = Route.useParams();
  const navigate = useNavigate();
  const { data, isLoading } = useQuery({
    queryKey: ["category", slug],
    queryFn: () => fetchPostsByCategorySlug(slug, 40),
  });

  const goBack = () => {
    if (window.history.length > 1) {
      window.history.back();
    } else {
      navigate({ to: "/" });
    }
  };

  return (
    <div>
      <div className="sticky top-0 z-30 bg-background/85 backdrop-blur-lg border-b border-border" style={{ paddingTop: "var(--safe-top)" }}>
        <div className="h-12 flex items-center px-2 gap-2">
          <button type="button" onClick={goBack} className="h-10 w-10 grid place-items-center rounded-full hover:bg-muted active:bg-muted" aria-label="Back">
            <ArrowLeft className="h-5 w-5" />
          </button>
          <h1 className="font-serif font-bold text-lg truncate">
            {data?.category?.name ?? "Category"}
          </h1>
        </div>
      </div>

      <div className="px-4 pt-2">
        {isLoading && (
          <div className="space-y-4 pt-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-24 rounded-lg bg-muted animate-pulse" />
            ))}
          </div>
        )}
        {data?.posts.length === 0 && !isLoading && (
          <p className="text-sm text-muted-foreground py-12 text-center">No stories yet in this topic.</p>
        )}
        {data?.posts.map((p) => <PostCard key={p.id} post={p} />)}
      </div>
    </div>
  );
}
