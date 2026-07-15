import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { LogOut, Bookmark, Sparkles, Crown, ChevronRight } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { useSubscription } from "@/hooks/use-subscription";
import { aimAuth } from "@/integrations/aim/auth-client";

export const Route = createFileRoute("/profile")({
  component: ProfilePage,
});

function ProfilePage() {
  const { user, loading } = useAuth();
  const { isSubscriber, plan, subscription } = useSubscription();
  const navigate = useNavigate();

  if (loading) {
    return <div className="p-6"><div className="h-24 bg-muted rounded animate-pulse" /></div>;
  }

  if (!user) {
    return (
      <div className="px-6 py-12 text-center">
        <div className="h-20 w-20 mx-auto rounded-full bg-primary grid place-items-center mb-4">
          <Sparkles className="h-9 w-9 text-primary-foreground" />
        </div>
        <h1 className="text-xl font-bold font-serif">Welcome to AIM Mobile</h1>
        <p className="text-sm text-muted-foreground mt-2 mb-6">
          Sign in to save articles and sync your reading list.
        </p>
        <Link to="/login" className="inline-block rounded-full bg-primary text-primary-foreground px-6 py-3 text-sm font-semibold">
          Sign in / Create account
        </Link>
      </div>
    );
  }

  const initial = (user.email ?? "U")[0].toUpperCase();

  return (
    <div className="px-4 py-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="h-14 w-14 rounded-full bg-primary grid place-items-center font-black text-xl text-primary-foreground">
          {initial}
        </div>
        <div>
          <div className="font-semibold">{user.email}</div>
          <div className="text-xs text-muted-foreground">
            {isSubscriber ? (plan ? plan.name : "Member") : "AIM reader"}
          </div>
        </div>
      </div>

      {isSubscriber ? (
        <div className="mb-6 rounded-xl border border-primary/40 bg-primary/10 p-4">
          <div className="flex items-center gap-2 text-sm font-semibold">
            <Crown className="h-4 w-4 text-primary" />
            {plan ? plan.name : "Active membership"}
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
      ) : (
        <Link
          to="/subscribe"
          className="mb-6 flex items-center gap-3 rounded-xl bg-primary text-primary-foreground p-4 active:scale-[0.99] transition-transform"
        >
          <Crown className="h-5 w-5" />
          <div className="flex-1">
            <div className="text-sm font-semibold">Go premium</div>
            <div className="text-xs opacity-90">Unlimited articles, ad-free</div>
          </div>
          <ChevronRight className="h-5 w-5" />
        </Link>
      )}

      <div className="rounded-xl border border-border bg-card divide-y divide-border">
        <Link to="/bookmarks" className="flex items-center gap-3 p-4 active:bg-muted">
          <Bookmark className="h-5 w-5 text-muted-foreground" />
          <span className="text-sm font-medium">Saved articles</span>
        </Link>
        <button
          onClick={async () => {
            await aimAuth.auth.signOut();
            navigate({ to: "/" });
          }}
          className="w-full flex items-center gap-3 p-4 active:bg-muted text-destructive"
        >
          <LogOut className="h-5 w-5" />
          <span className="text-sm font-medium">Sign out</span>
        </button>
      </div>

      <p className="text-[11px] text-muted-foreground text-center mt-8">
        AIM Mobile · powered by Analytics India Magazine
      </p>
    </div>
  );
}
