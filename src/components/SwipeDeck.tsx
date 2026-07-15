import { useCallback, useEffect, useRef, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Bookmark, BookmarkCheck, Share2, BookOpen, ChevronUp } from "lucide-react";
import type { Post } from "@/lib/aim-queries";
import { getOrCreatePostSummary, type PostSummary } from "@/lib/summaries.functions";
import { addBookmark, removeBookmark, isBookmarked } from "@/lib/bookmarks";
import { useAuth } from "@/hooks/use-auth";

type Props = {
  posts: Post[];
};

const SWIPE_DIST = 60; // px
const SWIPE_VELOCITY = 0.4; // px/ms
const TRANSITION_MS = 280;
const WHEEL_DIST = 36; // trackpad/mouse-wheel px before advancing
const WHEEL_RESET_MS = 420;

export function SwipeDeck({ posts }: Props) {
  const [index, setIndex] = useState(0);
  const [animating, setAnimating] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const indexRef = useRef(0);
  const rafRef = useRef<number | null>(null);
  const pending = useRef<{ x: number; y: number } | null>(null);
  const drag = useRef<{
    startX: number;
    startY: number;
    startT: number;
    pointerId: number;
    locked: "v" | "h" | null;
    handled: boolean;
    captured: boolean;
    target: HTMLElement | null;
  } | null>(null);
  const wheel = useRef<{ accumY: number; locked: boolean; resetId: number | null }>({
    accumY: 0,
    locked: false,
    resetId: null,
  });
  const navigate = useNavigate();

  const max = posts.length - 1;

  const baseTransform = (i: number) => `translate3d(0, ${-i * 100}%, 0)`;

  // Keep index in a ref for imperative drag math without re-subscribing handlers.
  useEffect(() => {
    indexRef.current = index;
  }, [index]);

  // Own the track transform declaratively via effect so the settle animation
  // always fires (even when index is unchanged after an imperative drag).
  useEffect(() => {
    const t = trackRef.current;
    if (!t) return;
    t.style.transition = animating
      ? `transform ${TRANSITION_MS}ms cubic-bezier(.22,.61,.36,1)`
      : "none";
    t.style.transform = baseTransform(index);
  }, [index, animating]);

  const flushDrag = useCallback(() => {
    rafRef.current = null;
    const t = trackRef.current;
    const p = pending.current;
    if (!t || !p) return;
    t.style.transition = "none";
    t.style.transform = `translate3d(${p.x}px, calc(${-indexRef.current * 100}% + ${p.y}px), 0)`;
  }, []);

  const scheduleDrag = useCallback(
    (x: number, y: number) => {
      pending.current = { x, y };
      if (rafRef.current == null) {
        rafRef.current = requestAnimationFrame(flushDrag);
      }
    },
    [flushDrag],
  );

  const cancelPending = useCallback(() => {
    if (rafRef.current != null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    pending.current = null;
  }, []);

  const settle = useCallback(() => {
    setAnimating(true);
    window.setTimeout(() => setAnimating(false), TRANSITION_MS);
  }, []);

  const goTo = useCallback(
    (next: number) => {
      cancelPending();
      const clamped = Math.max(0, Math.min(max, next));
      indexRef.current = clamped;
      setIndex(clamped);
      setAnimating(true);
      window.setTimeout(() => setAnimating(false), TRANSITION_MS);
    },
    [max, cancelPending],
  );

  const resetWheelSoon = useCallback(() => {
    const w = wheel.current;
    if (w.resetId) window.clearTimeout(w.resetId);
    w.resetId = window.setTimeout(() => {
      w.accumY = 0;
      w.locked = false;
      w.resetId = null;
    }, WHEEL_RESET_MS);
  }, []);

  const beginDrag = (clientX: number, clientY: number, pointerId: number, target: HTMLElement | null) => {
    if (animating) return;
    if (drag.current) return;
    drag.current = {
      startX: clientX,
      startY: clientY,
      startT: performance.now(),
      pointerId,
      locked: null,
      handled: false,
      captured: false,
      target,
    };
  };

  const updateDrag = (clientX: number, clientY: number, prevent: () => void) => {
    const d = drag.current;
    if (!d) return;
    const dx = clientX - d.startX;
    const dy = clientY - d.startY;
    if (!d.locked) {
      if (Math.abs(dx) > 8 || Math.abs(dy) > 8) {
        d.locked = Math.abs(dy) > Math.abs(dx) ? "v" : "h";
        // Only capture the pointer once a real drag begins, so taps on
        // buttons still deliver their click.
        if (d.pointerId >= 0 && d.target && !d.captured) {
          try {
            d.target.setPointerCapture(d.pointerId);
            d.captured = true;
          } catch {
            /* ignore */
          }
        }
      } else {
        return;
      }
    }
    if (d.locked === "v") {
      prevent();
      d.handled = true;
      // resist at edges
      let next = dy;
      if ((index === 0 && dy > 0) || (index === max && dy < 0)) next = dy * 0.3;
      scheduleDrag(0, next);
    } else if (d.locked === "h") {
      prevent();
      d.handled = true;
      // Only left-swipe is actionable; follow the finger left, resist right.
      const nx = dx < 0 ? dx : dx * 0.25;
      scheduleDrag(nx, 0);
    }
  };

  const finishDrag = (clientX: number, clientY: number) => {
    const d = drag.current;
    if (!d) return;
    drag.current = null;
    cancelPending();

    // Always release pointer capture so it never leaks to the next page
    if (d.pointerId >= 0 && d.target && d.captured) {
      try {
        d.target.releasePointerCapture(d.pointerId);
      } catch {
        /* ignore */
      }
    }

    const dx = clientX - d.startX;
    const dy = clientY - d.startY;
    const dt = Math.max(1, performance.now() - d.startT);

    if (d.locked === "h") {
      // swipe-left → open article
      if (dx < -SWIPE_DIST && Math.abs(dy) < 50) {
        const post = posts[index];
        if (post?.slug) {
          navigate({ to: "/article/$slug", params: { slug: post.slug } });
          return;
        }
      }
      settle();
      return;
    }

    if (d.locked === "v") {
      const v = Math.abs(dy) / dt;
      if (dy < -SWIPE_DIST || (dy < 0 && v > SWIPE_VELOCITY)) {
        goTo(index + 1);
      } else if (dy > SWIPE_DIST || (dy > 0 && v > SWIPE_VELOCITY)) {
        goTo(index - 1);
      } else {
        settle();
      }
      return;
    }

    settle();
  };

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (animating) return;
    beginDrag(e.clientX, e.clientY, e.pointerId, e.currentTarget as HTMLElement);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    updateDrag(e.clientX, e.clientY, () => {
      e.preventDefault();
      e.stopPropagation();
    });
  };

  const endPointerDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    finishDrag(e.clientX, e.clientY);
  };

  const onTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    const touch = e.changedTouches[0];
    if (!touch) return;
    beginDrag(touch.clientX, touch.clientY, -1, null);
  };

  const onTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    const touch = e.changedTouches[0];
    if (!touch) return;
    updateDrag(touch.clientX, touch.clientY, () => {
      e.preventDefault();
      e.stopPropagation();
    });
  };

  const onTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    const touch = e.changedTouches[0];
    if (!touch) return;
    finishDrag(touch.clientX, touch.clientY);
  };

  const onWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (animating || posts.length < 2) return;
    if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;

    e.preventDefault();
    e.stopPropagation();

    const w = wheel.current;
    resetWheelSoon();
    if (w.locked) return;

    w.accumY += e.deltaY;
    if (Math.abs(w.accumY) < WHEEL_DIST) return;

    w.locked = true;
    if (w.accumY > 0) {
      goTo(index + 1);
    } else {
      goTo(index - 1);
    }
    w.accumY = 0;
  };

  // Keyboard support (desktop)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowDown" || e.key === "PageDown" || e.key === " ") {
        e.preventDefault();
        goTo(index + 1);
      } else if (e.key === "ArrowUp" || e.key === "PageUp") {
        e.preventDefault();
        goTo(index - 1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [goTo, index]);

  useEffect(() => {
    return () => {
      const id = wheel.current.resetId;
      if (id) window.clearTimeout(id);
      if (rafRef.current != null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  return (
    <div
      className="relative h-[calc(100dvh-56px-var(--safe-bottom)-56px-var(--safe-top))] overflow-hidden overscroll-contain bg-background select-none touch-none"
      style={{ touchAction: "none", overscrollBehavior: "contain" }}
    >
      <div
        ref={containerRef}
        className="absolute inset-0 touch-none"
        style={{ touchAction: "none" }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endPointerDrag}
        onPointerCancel={endPointerDrag}
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
        onTouchCancel={onTouchEnd}
        onWheel={onWheel}
      >
        <div
          ref={trackRef}
          className="h-full will-change-transform"
          style={{
            transform: baseTransform(index),
            transition: "none",
          }}
        >
          {posts.map((p, i) => (
            <div key={p.id} className="h-full w-full">
              <SwipeCard post={p} active={Math.abs(i - index) <= 1} isFirst={index === 0 && i === 0} totalNext={max} />
            </div>
          ))}
        </div>
      </div>

      {/* Progress dots */}
      {posts.length > 1 && (
        <div className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 flex flex-col gap-1.5">
          {posts.slice(0, Math.min(posts.length, 8)).map((_, i) => {
            // Window of dots around current
            const winStart = Math.max(0, Math.min(posts.length - 8, index - 3));
            const realI = winStart + i;
            const active = realI === index;
            return (
              <span
                key={realI}
                className={`h-1.5 rounded-full transition-all ${
                  active ? "w-1.5 bg-primary" : "w-1 bg-foreground/20"
                }`}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}


function SwipeCard({
  post,
  active,
  isFirst,
  totalNext,
}: {
  post: Post;
  active: boolean;
  isFirst: boolean;
  totalNext: number;
}) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const qc = useQueryClient();
  const summarize = useServerFn(getOrCreatePostSummary);
  const summary = useQuery({
    queryKey: ["summary", post.id],
    queryFn: () => summarize({ data: { post_id: post.id } }) as Promise<PostSummary>,
    enabled: active,
    staleTime: 1000 * 60 * 60,
    gcTime: 1000 * 60 * 60 * 24,
  });

  const bookmarked = useQuery({
    queryKey: ["bookmark", user?.id, post.id],
    queryFn: () => isBookmarked(user!.id, post.id),
    enabled: !!user && active,
  });

  const toggleBookmark = useMutation({
    mutationFn: async () => {
      if (!user) return;
      if (bookmarked.data) {
        await removeBookmark(user.id, post.id);
      } else {
        await addBookmark(user.id, {
          post_id: post.id,
          title: post.title,
          slug: post.slug,
          image_url: post.image_url,
          excerpt: post.excerpt,
        });
      }
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["bookmark", user?.id, post.id] });
      qc.invalidateQueries({ queryKey: ["bookmarks", user?.id] });
    },
  });

  const goRead = () => {
    if (post.slug) navigate({ to: "/article/$slug", params: { slug: post.slug } });
  };

  const onSave = () => {
    if (!user) {
      navigate({ to: "/login" });
      return;
    }
    toggleBookmark.mutate();
  };

  const share = async () => {
    const url = `https://analyticsindiamag.com/${post.slug ?? ""}`;
    if (typeof navigator !== "undefined" && (navigator as Navigator).share) {
      try {
        await (navigator as Navigator).share({ title: post.title, url });
      } catch {
        /* user cancelled */
      }
    } else if (typeof navigator !== "undefined") {
      await navigator.clipboard?.writeText(url);
    }
  };

  // Prevent the drag layer from swallowing button taps.
  const stopDrag = (e: React.PointerEvent | React.TouchEvent) => {
    e.stopPropagation();
  };

  const takeaways = summary.data?.takeaways ?? [];
  const summaryText = summary.data?.summary ?? "";

  return (
    <article className="h-full w-full flex flex-col bg-background">
      {/* Image */}
      <div className="relative w-full shrink-0 overflow-hidden bg-muted aspect-[16/10] max-h-[40dvh]">
        {post.image_url && (
          <img
            src={post.image_url}
            alt=""
            className="w-full h-full object-cover"
            draggable={false}
            loading="lazy"
          />
        )}
      </div>

      {/* Content */}
      <div className="flex-1 min-h-0 flex flex-col px-5 pt-4">
        <h2 className="font-serif font-bold text-[22px] leading-tight tracking-tight">
          {post.title}
        </h2>


        <div className="mt-2.5 flex-1 min-h-0 overflow-y-auto no-scrollbar pr-1">
          {summary.isLoading && (
            <ul className="space-y-3">
              {[0, 1, 2, 3].map((i) => (
                <li key={i} className="flex gap-2.5 items-start">
                  <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-muted shrink-0" />
                  <span
                    className="h-3.5 rounded bg-muted animate-pulse"
                    style={{ width: `${88 - i * 9}%` }}
                  />
                </li>
              ))}
            </ul>
          )}

          {!summary.isLoading && takeaways.length > 0 && (
            <ul className="space-y-2.5">
              {takeaways.map((t, i) => (
                <li
                  key={i}
                  className="flex gap-2.5 text-[15px] leading-snug text-foreground/90"
                >
                  <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-primary shrink-0" />
                  <span>{t}</span>
                </li>
              ))}
            </ul>
          )}

          {!summary.isLoading && takeaways.length === 0 && (
            <p className="text-[15px] leading-relaxed text-foreground/85">
              {summaryText || post.excerpt}
            </p>
          )}
        </div>

        {/* Caption summary (above action bar) */}
        {!summary.isLoading && summaryText && takeaways.length > 0 && (
          <p className="shrink-0 mt-3 text-[12.5px] leading-relaxed text-muted-foreground italic line-clamp-2">
            {summaryText}
          </p>
        )}

        {/* Swipe hint on first card only */}
        {isFirst && totalNext > 0 && (
          <div className="shrink-0 mt-2 flex justify-center">
            <div className="flex items-center gap-1 text-[10.5px] font-medium text-muted-foreground/80 animate-bounce">
              <ChevronUp className="h-3 w-3" />
              Swipe up for next
            </div>
          </div>
        )}

        {/* Action bar */}
        <div className="shrink-0 pt-3 pb-2 flex items-center gap-2">
          <button
            type="button"
            onPointerDown={stopDrag}
            onTouchStart={stopDrag}
            onClick={goRead}
            className="flex-1 h-11 rounded-full bg-primary text-primary-foreground font-semibold text-sm flex items-center justify-center gap-2 active:scale-[0.98] transition-transform"
          >
            <BookOpen className="h-4 w-4" />
            Read full story
          </button>
          <button
            type="button"
            onPointerDown={stopDrag}
            onTouchStart={stopDrag}
            onClick={share}
            aria-label="Share"
            className="h-11 w-11 rounded-full bg-secondary text-secondary-foreground grid place-items-center active:scale-95 transition-transform"
          >
            <Share2 className="h-4 w-4" />
          </button>
          <button
            type="button"
            onPointerDown={stopDrag}
            onTouchStart={stopDrag}
            onClick={onSave}
            aria-label={bookmarked.data ? "Remove bookmark" : "Save"}
            className="h-11 w-11 rounded-full bg-secondary text-secondary-foreground grid place-items-center active:scale-95 transition-transform"
          >
            {bookmarked.data ? (
              <BookmarkCheck className="h-4 w-4 text-primary" fill="currentColor" />
            ) : (
              <Bookmark className="h-4 w-4" />
            )}
          </button>
        </div>


        <p className="shrink-0 text-[10px] text-muted-foreground/70 text-center pb-2">
          Summary by AI · Swipe left or tap to read full
        </p>
      </div>
    </article>
  );
}
