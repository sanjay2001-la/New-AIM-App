import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState, useMemo } from "react";
import { fetchMedia } from "@/lib/aim-queries";

export const Route = createFileRoute("/media")({
  component: MediaPage,
});

function MediaPage() {
  const [filter, setFilter] = useState<string>("all");
  const { data, isLoading } = useQuery({ queryKey: ["media"], queryFn: () => fetchMedia(60) });

  const types = useMemo(() => {
    const s = new Set<string>();
    (data ?? []).forEach((m) => s.add(m.type));
    return ["all", ...Array.from(s)];
  }, [data]);

  const filtered = useMemo(() => {
    if (!data) return [];
    return filter === "all" ? data : data.filter((m) => m.type === filter);
  }, [data, filter]);

  return (
    <div>
      <div className="px-4 pt-5">
        <h1 className="text-2xl font-bold font-serif">Media</h1>
        <p className="text-sm text-muted-foreground">Videos, podcasts & visual stories</p>
      </div>

      <div className="flex gap-2 overflow-x-auto no-scrollbar px-4 py-3">
        {types.map((t) => (
          <button
            key={t}
            onClick={() => setFilter(t)}
            className={`shrink-0 text-xs font-semibold px-3 py-1.5 rounded-full ${
              filter === t ? "bg-foreground text-background" : "bg-secondary text-secondary-foreground"
            }`}
          >
            {t === "all" ? "All" : t.charAt(0).toUpperCase() + t.slice(1)}
          </button>
        ))}
      </div>

      <div className="px-4 grid grid-cols-2 gap-3 pb-4">
        {isLoading && Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="aspect-[4/5] rounded-xl bg-muted animate-pulse" />
        ))}
        {filtered.map((m) => (
          <div key={m.id} className="rounded-xl overflow-hidden bg-card border border-border">
            <div className="aspect-[4/3] bg-muted">
              <img src={m.image_url} alt={m.title} className="w-full h-full object-cover" loading="lazy" />
            </div>
            <div className="p-2.5">
              <div className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold">{m.type}</div>
              <h3 className="font-serif text-sm font-semibold leading-snug mt-0.5 line-clamp-2">{m.title}</h3>
            </div>
          </div>
        ))}
        {!isLoading && filtered.length === 0 && (
          <p className="col-span-2 text-sm text-muted-foreground py-10 text-center">No media here yet.</p>
        )}
      </div>
    </div>
  );
}
