import { useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useQuery } from "@tanstack/react-query";
import { useSubscription } from "./useSubscription";
import { fetchFreeArticlesPerDay } from "@/lib/subscription";

function todayKey() {
  return `aim-free-reads-${new Date().toISOString().slice(0, 10)}`;
}

async function readToday(): Promise<string[]> {
  try {
    const raw = await AsyncStorage.getItem(todayKey());
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

async function recordRead(postId: string) {
  try {
    const set = new Set(await readToday());
    set.add(postId);
    await AsyncStorage.setItem(todayKey(), JSON.stringify([...set]));
  } catch {}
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
    if (isSubscriber) { setLocked(false); return; }
    (async () => {
      const already = await readToday();
      if (already.includes(postId)) return setLocked(false);
      if (already.length < freePerDay) {
        await recordRead(postId);
        setLocked(false);
      } else {
        setLocked(true);
      }
    })();
  }, [loading, postId, isSubscriber, freePerDay]);

  return { locked, loading, isSubscriber, freePerDay };
}
