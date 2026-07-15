import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { Search as SearchIcon } from "lucide-react";
import { searchPosts } from "@/lib/aim-queries";
import { PostCard } from "@/components/PostCard";

export const Route = createFileRoute("/search")({
  component: SearchPage,
});

function SearchPage() {
  const [q, setQ] = useState("");
  const [debounced, setDebounced] = useState("");

  useEffect(() => {
    const t = setTimeout(() => setDebounced(q), 300);
    return () => clearTimeout(t);
  }, [q]);

  const { data, isFetching } = useQuery({
    queryKey: ["search", debounced],
    queryFn: () => searchPosts(debounced),
    enabled: debounced.length >= 2,
  });

  return (
    <div>
      <div className="px-4 pt-4 pb-2">
        <div className="relative">
          <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            autoFocus
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search articles, topics, authors…"
            className="w-full h-11 pl-9 pr-4 rounded-full bg-muted border border-transparent focus:border-primary focus:bg-background outline-none text-sm"
          />
        </div>
      </div>
      <div className="px-4">
        {debounced.length < 2 && (
          <p className="text-sm text-muted-foreground py-12 text-center">
            Type at least 2 characters to search.
          </p>
        )}
        {isFetching && <p className="text-xs text-muted-foreground py-3">Searching…</p>}
        {data && data.length === 0 && debounced.length >= 2 && !isFetching && (
          <p className="text-sm text-muted-foreground py-12 text-center">No results for "{debounced}".</p>
        )}
        {data?.map((p) => <PostCard key={p.id} post={p} />)}
      </div>
    </div>
  );
}
