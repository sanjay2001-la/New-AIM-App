import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useSubscription } from "@/hooks/use-subscription";
import { fetchFreeArticlesPerDay } from "@/lib/subscription";

// Mirrors AIM's metered paywall: subscribers get unlimited full articles;
// everyone else may open up to `free_articles_per_day` distinct articles per
// calendar day (tracked locally), after which the paywall appears.
function todayKey() {
  return `aim-free-reads-${new Date().toISOString().slice(0, 10)}`;
}

function readToday(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(todayKey());
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

function recordRead(postId: string) {
  if (typeof window === "undefined") return;
  try {
    const set = new Set(readToday());
    set.add(postId);
    window.localStorage.setItem(todayKey(), JSON.stringify([...set]));
  } catch {
    /* ignore */
  }
}

export function usePaywall(postId: string | undefined) {
  const { isSubscriber, loading: subLoading } = useSubscription();
  const freeQuery = useQuery({
    queryKey: ["free-articles-per-day"],
    queryFn: fetchFreeArticlesPerDay,
    staleTime: 1000 * 60 * 30,
  });

  const [locked, setLocked] = useState(false);

  const loading = subLoading || freeQuery.isLoading;
  const freePerDay = freeQuery.data ?? 0;

  useEffect(() => {
    if (loading || !postId) return;
    if (isSubscriber) {
      setLocked(false);
      return;
    }
    const already = readToday();
    if (already.includes(postId)) {
      setLocked(false);
      return;
    }
    if (already.length < freePerDay) {
      recordRead(postId);
      setLocked(false);
    } else {
      setLocked(true);
    }
  }, [loading, postId, isSubscriber, freePerDay]);

  return { locked, loading, isSubscriber, freePerDay };
}
