import { Link } from "@tanstack/react-router";
import { Lock, Check } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";

const PERKS = [
  "Unlimited full articles",
  "Ad-free reading",
  "Full expert analysis",
  "Exclusive newsletters",
];

// Shown in place of the article body when a non-subscriber hits the paywall.
export function Paywall() {
  const { user } = useAuth();
  return (
    <div className="relative mt-2">
      {/* Fade over the (cut-off) content above */}
      <div className="pointer-events-none absolute -top-24 inset-x-0 h-24 bg-gradient-to-b from-transparent to-background" />

      <div className="rounded-2xl border border-border bg-card p-6 text-center">
        <div className="mx-auto mb-4 h-12 w-12 rounded-full bg-primary grid place-items-center">
          <Lock className="h-5 w-5 text-primary-foreground" />
        </div>
        <h2 className="font-serif text-xl font-bold">Subscribe to keep reading</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          This is premium reporting from Analytics India Magazine. Join to unlock
          the full story and everything else.
        </p>

        <ul className="mt-5 space-y-2 text-left max-w-xs mx-auto">
          {PERKS.map((p) => (
            <li key={p} className="flex items-center gap-2.5 text-sm">
              <Check className="h-4 w-4 text-primary shrink-0" />
              <span>{p}</span>
            </li>
          ))}
        </ul>

        <Link
          to="/subscribe"
          className="mt-6 inline-block w-full rounded-full bg-primary text-primary-foreground px-6 py-3 text-sm font-semibold active:scale-[0.98] transition-transform"
        >
          View membership plans
        </Link>
        {!user && (
          <p className="mt-3 text-xs text-muted-foreground">
            Already a member?{" "}
            <Link to="/login" search={{ redirect: "/subscribe" }} className="underline font-medium">
              Sign in
            </Link>
          </p>
        )}
      </div>
    </div>
  );
}
