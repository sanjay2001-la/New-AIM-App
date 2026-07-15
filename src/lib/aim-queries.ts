import { aimClient as supabase } from "@/integrations/aim/client";

export type Post = {
  id: string;
  title: string;
  slug: string | null;
  excerpt: string;
  content: string;
  image_url: string | null;
  published_at: string | null;
  created_at: string;
  read_time: string | null;
  view_count: number;
  category_id: string | null;
  author_id: string | null;
  featured: boolean | null;
};

const POST_LIST_FIELDS =
  "id,title,slug,excerpt,image_url,published_at,read_time,view_count,category_id,author_id,featured";

export async function fetchLatestPosts(limit = 20, offset = 0): Promise<Post[]> {
  const { data, error } = await supabase
    .from("posts")
    .select(POST_LIST_FIELDS)
    .eq("published", true)
    .order("published_at", { ascending: false, nullsFirst: false })
    .range(offset, offset + limit - 1);
  if (error) throw error;
  return (data ?? []) as unknown as Post[];
}

export async function fetchFeaturedPosts(limit = 5): Promise<Post[]> {
  const { data, error } = await supabase
    .from("posts")
    .select(POST_LIST_FIELDS)
    .eq("published", true)
    .eq("featured", true)
    .order("published_at", { ascending: false, nullsFirst: false })
    .limit(limit);
  if (error) throw error;
  return (data ?? []) as unknown as Post[];
}

export type PostDetail = Post & {
  content: string;
  author: { id: string; name: string; slug: string | null; image_url: string | null; bio: string | null } | null;
  category: { id: string; name: string; slug: string } | null;
};

export async function fetchPostBySlug(slug: string): Promise<PostDetail | null> {
  const { data, error } = await supabase
    .from("posts")
    .select(
      "*, author:authors!posts_author_id_fkey(id,name,slug,image_url,bio), category:categories(id,name,slug)"
    )
    .eq("slug", slug)
    .maybeSingle();
  if (error) throw error;
  return (data as unknown as PostDetail) ?? null;
}

export type Category = {
  id: string;
  name: string;
  slug: string;
  count: number | null;
  display_order: number;
};

export async function fetchCategories(): Promise<Category[]> {
  const { data, error } = await supabase
    .from("categories")
    .select("id,name,slug,count,display_order")
    .order("display_order", { ascending: true })
    .order("name", { ascending: true });
  if (error) throw error;
  return (data ?? []) as Category[];
}

export async function fetchPostsByCategorySlug(slug: string, limit = 20, offset = 0) {
  const { data: cat, error: catErr } = await supabase
    .from("categories")
    .select("id,name,slug")
    .eq("slug", slug)
    .maybeSingle();
  if (catErr) throw catErr;
  if (!cat) return { category: null, posts: [] as Post[] };

  const { data, error } = await supabase
    .from("posts")
    .select(POST_LIST_FIELDS)
    .eq("published", true)
    .eq("category_id", cat.id)
    .order("published_at", { ascending: false, nullsFirst: false })
    .range(offset, offset + limit - 1);
  if (error) throw error;
  return { category: cat, posts: (data ?? []) as unknown as Post[] };
}

export async function searchPosts(q: string, limit = 30) {
  const term = q.trim();
  if (!term) return [] as Post[];
  const { data, error } = await supabase
    .from("posts")
    .select(POST_LIST_FIELDS)
    .eq("published", true)
    .or(`title.ilike.%${term}%,excerpt.ilike.%${term}%`)
    .order("published_at", { ascending: false, nullsFirst: false })
    .limit(limit);
  if (error) throw error;
  return (data ?? []) as unknown as Post[];
}

export type MediaItem = {
  id: string;
  title: string;
  image_url: string;
  type: string;
  created_at: string;
};

export async function fetchMedia(limit = 40): Promise<MediaItem[]> {
  const { data, error } = await supabase
    .from("media")
    .select("id,title,image_url,type,created_at")
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error) throw error;
  return (data ?? []) as MediaItem[];
}

export async function fetchPostsByIds(ids: string[]): Promise<Post[]> {
  if (ids.length === 0) return [];
  const { data, error } = await supabase
    .from("posts")
    .select(POST_LIST_FIELDS)
    .in("id", ids);
  if (error) throw error;
  return (data ?? []) as unknown as Post[];
}
