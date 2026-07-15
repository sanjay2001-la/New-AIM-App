import { Link } from "@tanstack/react-router";
import type { Post } from "@/lib/aim-queries";

function timeAgo(iso: string | null) {
  if (!iso) return "";
  const d = new Date(iso);
  const diff = (Date.now() - d.getTime()) / 1000;
  if (diff < 60) return "just now";
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  if (diff < 86400 * 7) return `${Math.floor(diff / 86400)}d ago`;
  return d.toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
}

export function PostCard({ post }: { post: Post }) {
  if (!post.slug) return null;
  return (
    <Link
      to="/article/$slug"
      params={{ slug: post.slug }}
      className="flex gap-3 py-4 border-b border-border active:bg-muted/40 transition-colors -mx-4 px-4"
    >
      <div className="flex-1 min-w-0">
        <h3 className="font-serif text-[1.05rem] leading-snug font-semibold text-foreground line-clamp-3">
          {post.title}
        </h3>
        <div className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
          <span>{timeAgo(post.published_at ?? post.created_at)}</span>
          {post.read_time && <><span>·</span><span>{post.read_time}</span></>}
        </div>
      </div>
      {post.image_url && (
        <div className="shrink-0 w-24 h-24 rounded-lg overflow-hidden bg-muted">
          <img
            src={post.image_url}
            alt=""
            loading="lazy"
            className="w-full h-full object-cover"
          />
        </div>
      )}
    </Link>
  );
}

export function FeaturedPostCard({ post }: { post: Post }) {
  if (!post.slug) return null;
  return (
    <Link
      to="/article/$slug"
      params={{ slug: post.slug }}
      className="block rounded-2xl overflow-hidden bg-card border border-border shadow-sm active:scale-[0.99] transition-transform"
    >
      {post.image_url && (
        <div className="aspect-[16/10] bg-muted overflow-hidden">
          <img src={post.image_url} alt="" className="w-full h-full object-cover" loading="lazy" />
        </div>
      )}
      <div className="p-4">
        <div className="inline-block text-[10px] font-bold uppercase tracking-wider bg-primary text-primary-foreground px-2 py-1 rounded mb-2">
          Featured
        </div>
        <h2 className="font-serif text-xl font-bold leading-tight text-foreground line-clamp-3">
          {post.title}
        </h2>
        <p className="mt-2 text-sm text-muted-foreground line-clamp-2">{post.excerpt}</p>
      </div>
    </Link>
  );
}
