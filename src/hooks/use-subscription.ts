import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import {
  fetchActiveSubscription,
  fetchPlans,
  type ActiveSubscription,
  type SubscriptionPlan,
} from "@/lib/subscription";

export function usePlans() {
  return useQuery({
    queryKey: ["subscription-plans"],
    queryFn: fetchPlans,
    staleTime: 1000 * 60 * 30,
  });
}

export function useSubscription() {
  const { user, loading: authLoading } = useAuth();
  const plansQuery = usePlans();

  const subQuery = useQuery({
    queryKey: ["active-subscription", user?.id],
    queryFn: () => fetchActiveSubscription(user!.id),
    enabled: !!user,
    staleTime: 1000 * 30,
  });

  const subscription: ActiveSubscription | null = subQuery.data ?? null;
  const plan: SubscriptionPlan | null = subscription
    ? plansQuery.data?.find((p) => p.id === subscription.plan_id) ?? null
    : null;

  return {
    isSubscriber: !!subscription,
    subscription,
    plan,
    loading: authLoading || (!!user && subQuery.isLoading),
  };
}
