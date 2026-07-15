// Subscription + paywall data layer, backed by the shared AIM backend.
// Plans and paywall settings are public (aimClient). The user's active
// subscription is owner-scoped and read with the authenticated client (aimAuth).
import { aimClient } from "@/integrations/aim/client";
import { aimAuth } from "@/integrations/aim/auth-client";

export type SubscriptionPlan = {
  id: string;
  name: string;
  description: string | null;
  price_inr: number;
  billing_period: string; // "monthly" | "yearly"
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

// Statuses that grant access to paid content.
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
  const active = rows.find(
    (r) =>
      ACTIVE_STATUSES.includes((r.status ?? "").toLowerCase()) &&
      (!r.current_period_end || new Date(r.current_period_end).getTime() > now),
  );
  return active ?? null;
}

// Reads AIM's paywall knob: number of full articles an anonymous / free reader
// may open per day. `0` means every full article requires a membership.
export async function fetchFreeArticlesPerDay(): Promise<number> {
  const { data, error } = await aimClient
    .from("site_settings")
    .select("value")
    .eq("key", "free_articles_per_day")
    .maybeSingle();
  if (error) throw error;
  const raw = data?.value;
  const n = typeof raw === "number" ? raw : Number(raw);
  return Number.isFinite(n) ? n : 0;
}

export function formatPrice(inrPaise: number): string {
  // Prices are stored in paise (e.g. 54900 = ₹549).
  const rupees = inrPaise / 100;
  return `₹${rupees.toLocaleString("en-IN", { maximumFractionDigits: 0 })}`;
}

export function billingLabel(period: string): string {
  return period === "yearly" ? "/yr" : period === "monthly" ? "/mo" : `/${period}`;
}
