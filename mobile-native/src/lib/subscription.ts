import { aimClient } from "@/integrations/aim/client";
import { aimAuth } from "@/integrations/aim/auth-client";

export type SubscriptionPlan = {
  id: string;
  name: string;
  description: string | null;
  price_inr: number;
  billing_period: string;
  features: string[];
  includes_print: boolean;
  display_order: number;
};

export type ActiveSubscription = {
  id: string;
  plan_id: string;
  status: string;
  current_period_end: string | null;
  cancel_at_period_end: boolean | null;
};

const ACTIVE_STATUSES = ["active", "trialing", "authenticated"];

export async function fetchPlans(): Promise<SubscriptionPlan[]> {
  const { data, error } = await aimClient
    .from("subscription_plans")
    .select("id,name,description,price_inr,billing_period,features,includes_print,display_order")
    .eq("is_active", true)
    .eq("is_hidden", false)
    .order("display_order", { ascending: true });
  if (error) throw error;
  return (data ?? []) as unknown as SubscriptionPlan[];
}

export async function fetchActiveSubscription(userId: string): Promise<ActiveSubscription | null> {
  const { data, error } = await aimAuth
    .from("user_subscriptions")
    .select("id,plan_id,status,current_period_end,cancel_at_period_end")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });
  if (error) throw error;
  const rows = (data ?? []) as unknown as ActiveSubscription[];
  const now = Date.now();
  return (
    rows.find(
      (r) =>
        ACTIVE_STATUSES.includes((r.status ?? "").toLowerCase()) &&
        (!r.current_period_end || new Date(r.current_period_end).getTime() > now),
    ) ?? null
  );
}

export async function fetchFreeArticlesPerDay(): Promise<number> {
  const { data, error } = await aimClient
    .from("site_settings")
    .select("value")
    .eq("key", "free_articles_per_day")
    .maybeSingle();
  if (error) throw error;
  const n = typeof data?.value === "number" ? data.value : Number(data?.value);
  return Number.isFinite(n) ? n : 0;
}

export function formatPrice(inrPaise: number): string {
  return `₹${(inrPaise / 100).toLocaleString("en-IN", { maximumFractionDigits: 0 })}`;
}

export function billingLabel(period: string): string {
  return period === "yearly" ? "/yr" : period === "monthly" ? "/mo" : `/${period}`;
}
