import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Check, CreditCard, Loader2, Sparkles, ShieldCheck } from "lucide-react";
import { usePlans, useSubscription } from "@/hooks/use-subscription";
import { useAuth } from "@/hooks/use-auth";
import { startStripeCheckout, startRazorpayCheckout } from "@/lib/checkout";
import { formatPrice, billingLabel, type SubscriptionPlan } from "@/lib/subscription";

export const Route = createFileRoute("/subscribe")({
  validateSearch: (s: Record<string, unknown>) => ({
    status: typeof s.status === "string" ? s.status : undefined,
  }),
  component: SubscribePage,
});

function SubscribePage() {
  const navigate = useNavigate();
  const { status } = Route.useSearch();
  const { user, loading: authLoading } = useAuth();
  const plansQuery = usePlans();
  const { isSubscriber, plan: currentPlan, subscription, loading: subLoading } = useSubscription();
  const qc = useQueryClient();

  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const goCheckout = async (plan: SubscriptionPlan, method: "stripe" | "razorpay") => {
    setError(null);
    if (!user) {
      navigate({ to: "/login", search: { redirect: "/subscribe" } });
      return;
    }
    setBusy(`${plan.id}-${method}`);
    try {
      if (method === "stripe") {
        await startStripeCheckout(plan.id);
      } else {
        await startRazorpayCheckout(
          plan.id,
          () => {
            qc.invalidateQueries({ queryKey: ["active-subscription"] });
            navigate({ to: "/subscribe", search: { status: "success" } });
            setBusy(null);
          },
          () => setBusy(null),
        );
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Checkout failed. Please try again.");
      setBusy(null);
    }
  };

  return (
    <div className="min-h-dvh">
      <div className="h-12 flex items-center px-2" style={{ paddingTop: "var(--safe-top)" }}>
        <Link to="/" className="h-10 w-10 grid place-items-center rounded-full hover:bg-muted">
          <ArrowLeft className="h-5 w-5" />
        </Link>
      </div>

      <div className="px-5 pb-16 max-w-md mx-auto">
        <div className="h-11 w-11 rounded-xl bg-primary grid place-items-center mb-4">
          <Sparkles className="h-5 w-5 text-primary-foreground" />
        </div>
        <h1 className="font-serif text-2xl font-bold leading-tight">
          Unlimited AI &amp; tech insights
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Unrivaled analysis and stories about AI, technology, and the businesses
          shaping India — from award-winning journalists. One membership works
          here and on Analytics India Magazine.
        </p>

        {status === "success" && (
          <div className="mt-5 rounded-xl border border-primary/40 bg-primary/10 p-4 text-sm">
            <div className="font-semibold flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-primary" /> Payment received
            </div>
            <p className="mt-1 text-muted-foreground">
              Your membership is being activated. It unlocks automatically once
              confirmed — pull to refresh if content is still locked.
            </p>
          </div>
        )}
        {status === "cancelled" && (
          <div className="mt-5 rounded-xl border border-border bg-muted p-4 text-sm text-muted-foreground">
            Checkout cancelled. You can pick a plan whenever you're ready.
          </div>
        )}

        {isSubscriber && (
          <div className="mt-5 rounded-xl border border-primary/40 bg-primary/10 p-4">
            <div className="text-sm font-semibold flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-primary" />
              You're a member{currentPlan ? ` — ${currentPlan.name}` : ""}
            </div>
            {subscription?.current_period_end && (
              <p className="mt-1 text-xs text-muted-foreground">
                {subscription.cancel_at_period_end ? "Access until " : "Renews "}
                {new Date(subscription.current_period_end).toLocaleDateString(undefined, {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
              </p>
            )}
          </div>
        )}

        {error && (
          <div className="mt-5 rounded-xl border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive">
            {error}
          </div>
        )}

        <div className="mt-6 space-y-4">
          {(plansQuery.isLoading || subLoading || authLoading) &&
            [0, 1, 2].map((i) => (
              <div key={i} className="h-56 rounded-2xl bg-muted animate-pulse" />
            ))}

          {plansQuery.data?.map((plan, idx) => {
            const popular = idx === 1;
            return (
              <div
                key={plan.id}
                className={`rounded-2xl border p-5 ${
                  popular ? "border-primary ring-1 ring-primary" : "border-border"
                } bg-card`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold">{plan.name}</h3>
                      {popular && (
                        <span className="text-[10px] font-bold uppercase tracking-wide bg-primary text-primary-foreground px-2 py-0.5 rounded-full">
                          Popular
                        </span>
                      )}
                    </div>
                    {plan.description && (
                      <p className="mt-1 text-xs text-muted-foreground">{plan.description}</p>
                    )}
                  </div>
                  <div className="text-right shrink-0">
                    <div className="font-serif text-2xl font-bold">
                      {formatPrice(plan.price_inr)}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {billingLabel(plan.billing_period)}
                    </div>
                  </div>
                </div>

                {plan.features?.length > 0 && (
                  <ul className="mt-4 space-y-2">
                    {plan.features.map((f) => (
                      <li key={f} className="flex items-start gap-2.5 text-sm">
                        <Check className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                )}

                {!isSubscriber && (
                  <div className="mt-5 space-y-2">
                    <button
                      onClick={() => goCheckout(plan, "stripe")}
                      disabled={!!busy}
                      className="w-full h-11 rounded-full bg-primary text-primary-foreground font-semibold text-sm flex items-center justify-center gap-2 disabled:opacity-60 active:scale-[0.98] transition-transform"
                    >
                      {busy === `${plan.id}-stripe` ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <CreditCard className="h-4 w-4" />
                      )}
                      Pay with card
                    </button>
                    <button
                      onClick={() => goCheckout(plan, "razorpay")}
                      disabled={!!busy}
                      className="w-full h-11 rounded-full border border-border bg-background font-semibold text-sm flex items-center justify-center gap-2 disabled:opacity-60 active:scale-[0.98] transition-transform"
                    >
                      {busy === `${plan.id}-razorpay` ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : null}
                      Pay with UPI / Razorpay
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <p className="mt-6 text-center text-[11px] text-muted-foreground">
          Payments are processed securely by Stripe and Razorpay. Cancel anytime.
        </p>
      </div>
    </div>
  );
}
