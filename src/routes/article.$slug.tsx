import { createFileRoute, Link, useRouter, useNavigate } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ArrowLeft, Bookmark, BookmarkCheck, Share2 } from "lucide-react";
import { fetchPostBySlug } from "@/lib/aim-queries";
import { getOrCreatePostSummary } from "@/lib/summaries.functions";
import { addBookmark, removeBookmark, isBookmarked } from "@/lib/bookmarks";
import { useAuth } from "@/hooks/use-auth";
import { usePaywall } from "@/hooks/use-paywall";
import { Paywall } from "@/components/Paywall";

export const Route = createFileRoute("/article/$slug")({
  component: ArticlePage,
});

function ArticlePage() {
  const { slug } = Route.useParams();
  const router = useRouter();
  const navigate = useNavigate();
  const { user } = useAuth();
  const qc = useQueryClient();

  const { data: post, isLoading } = useQuery({
    queryKey: ["post", slug],
    queryFn: () => fetchPostBySlug(slug),
  });

  const getSummary = useServerFn(getOrCreatePostSummary);
  const summary = useQuery({
    queryKey: ["post-summary", post?.id],
    queryFn: () => getSummary({ data: { post_id: post!.id } }),
    enabled: !!post?.id,
  });
  const paywall = usePaywall(post?.id);



  const bookmarked = useQuery({
    queryKey: ["bookmark", user?.id, post?.id],
    queryFn: () => isBookmarked(user!.id, post!.id),
    enabled: !!user && !!post?.id,
  });

  const toggle = useMutation({
    mutationFn: async () => {
      if (!user || !post) return;
      if (bookmarked.data) await removeBookmark(user.id, post.id);
      else await addBookmark(user.id, {
        post_id: post.id,
        title: post.title,
        slug: post.slug,
        image_url: post.image_url,
        excerpt: post.excerpt,
      });
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["bookmark", user?.id, post?.id] });
      qc.invalidateQueries({ queryKey: ["bookmarks", user?.id] });
    },
  });

  const handleShare = async () => {
    if (!post) return;
    const url = `https://analyticsindiamag.com/${post.slug ?? ""}`;
    if (navigator.share) {
      try { await navigator.share({ title: post.title, url }); } catch {}
    } else {
      navigator.clipboard?.writeText(url);
    }
  };

  if (isLoading) {
    return (
      <div className="px-4 py-6 space-y-4">
        <div className="h-8 bg-muted rounded animate-pulse" />
        <div className="h-64 bg-muted rounded-xl animate-pulse" />
        <div className="space-y-2">
          <div className="h-4 bg-muted rounded animate-pulse" />
          <div className="h-4 bg-muted rounded animate-pulse" />
          <div className="h-4 bg-muted rounded animate-pulse w-2/3" />
        </div>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="p-8 text-center">
        <p className="text-muted-foreground">Article not found.</p>
        <Link to="/" className="mt-3 inline-block text-sm font-semibold underline">Back home</Link>
      </div>
    );
  }

  const published = post.published_at ?? post.created_at;
  const dateStr = published ? new Date(published).toLocaleDateString(undefined, { day: "numeric", month: "long", year: "numeric" }) : "";
  const author = post.author;
  const category = post.category;

  const goBack = () => {
    if (window.history.length > 1) {
      window.history.back();
    } else {
      navigate({ to: "/" });
    }
  };

  return (
    <article>
      {/* Header with back */}
      <div className="sticky top-0 z-30 bg-background/85 backdrop-blur-lg border-b border-border" style={{ paddingTop: "var(--safe-top)" }}>
        <div className="h-12 flex items-center justify-between px-2">
          <button
            type="button"
            onClick={goBack}
            className="h-10 w-10 grid place-items-center rounded-full hover:bg-muted active:bg-muted"
            aria-label="Back"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div className="flex items-center gap-1">
            <button onClick={handleShare} className="h-10 w-10 grid place-items-center rounded-full hover:bg-muted" aria-label="Share">
              <Share2 className="h-5 w-5" />
            </button>
            <button
              onClick={() => {
                if (!user) { router.navigate({ to: "/login" }); return; }
                toggle.mutate();
              }}
              className="h-10 w-10 grid place-items-center rounded-full hover:bg-muted"
              aria-label="Bookmark"
            >
              {bookmarked.data
                ? <BookmarkCheck className="h-5 w-5 text-primary" fill="currentColor" />
                : <Bookmark className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </div>

      {post.image_url && (
        <div className="aspect-[16/10] bg-muted">
          <img src={post.image_url} alt="" className="w-full h-full object-cover" />
        </div>
      )}

      <div className="px-4 pt-5 pb-10 max-w-prose mx-auto">
        {category && (
          <Link
            to="/category/$slug"
            params={{ slug: category.slug }}
            className="inline-block text-[11px] font-bold uppercase tracking-wider text-primary-foreground bg-primary px-2 py-1 rounded mb-3"
          >
            {category.name}
          </Link>
        )}
        <h1 className="font-serif text-2xl sm:text-3xl font-bold leading-tight text-foreground">
          {post.title}
        </h1>
        {summary.isLoading ? (
          <div className="mt-3 space-y-2">
            <div className="h-4 bg-muted rounded animate-pulse" />
            <div className="h-4 bg-muted rounded animate-pulse w-4/5" />
          </div>
        ) : (summary.data?.summary || post.excerpt) ? (
          <p className="mt-3 text-base text-muted-foreground leading-relaxed">
            {summary.data?.summary || post.excerpt}
          </p>
        ) : null}

        <div className="mt-4 flex items-center gap-3 py-3 border-y border-border">
          {author?.image_url ? (
            <img src={author.image_url} alt={author.name} className="h-10 w-10 rounded-full object-cover" />
          ) : (
            <div className="h-10 w-10 rounded-full bg-muted grid place-items-center font-bold text-muted-foreground">
              {author?.name?.[0] ?? "A"}
            </div>
          )}
          <div className="text-sm">
            <div className="font-semibold">{author?.name ?? "AIM Editorial"}</div>
            <div className="text-xs text-muted-foreground">
              {dateStr}{post.read_time ? ` · ${post.read_time}` : ""}
            </div>
          </div>
        </div>

        {paywall.loading ? (
          <div className="mt-5 space-y-2">
            <div className="h-4 bg-muted rounded animate-pulse" />
            <div className="h-4 bg-muted rounded animate-pulse" />
            <div className="h-4 bg-muted rounded animate-pulse w-2/3" />
          </div>
        ) : paywall.locked ? (
          <>
            <div
              className="prose-aim mt-5 relative max-h-[300px] overflow-hidden"
              dangerouslySetInnerHTML={{ __html: post.content }}
            />
            <Paywall />
          </>
        ) : (
          <div
            className="prose-aim mt-5"
            dangerouslySetInnerHTML={{ __html: post.content }}
          />
        )}
      </div>
    </article>
  );
}
