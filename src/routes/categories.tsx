import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { fetchCategories } from "@/lib/aim-queries";

export const Route = createFileRoute("/categories")({
  component: CategoriesPage,
});

function CategoriesPage() {
  const { data, isLoading } = useQuery({ queryKey: ["categories"], queryFn: fetchCategories });

  return (
    <div className="px-4 py-5">
      <h1 className="text-2xl font-bold font-serif mb-1">Topics</h1>
      <p className="text-sm text-muted-foreground mb-5">Browse stories by category</p>

      {isLoading && (
        <div className="grid grid-cols-2 gap-3">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="h-24 rounded-xl bg-muted animate-pulse" />
          ))}
        </div>
      )}

      <div className="grid grid-cols-2 gap-3">
        {data?.map((c, i) => (
          <Link
            key={c.id}
            to="/category/$slug"
            params={{ slug: c.slug }}
            className="relative h-24 rounded-xl bg-card border border-border overflow-hidden p-3 flex flex-col justify-between active:scale-[0.98] transition-transform"
            style={{
              backgroundImage: `linear-gradient(135deg, ${i % 3 === 0 ? "oklch(0.95 0.08 95)" : i % 3 === 1 ? "oklch(0.96 0.04 60)" : "oklch(0.96 0.03 250)"}, var(--card))`,
            }}
          >
            <div className="font-serif font-bold text-base leading-tight">{c.name}</div>
            <div className="text-[11px] text-muted-foreground">{c.count ?? 0} stories</div>
          </Link>
        ))}
      </div>
    </div>
  );
}
