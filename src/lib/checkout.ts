// Kicks off checkout against AIM's existing payment edge functions. Because this
// app authenticates against AIM, aimAuth.functions.invoke attaches the signed-in
// user's bearer token automatically, so the subscription is tied to their account.
import { aimAuth } from "@/integrations/aim/auth-client";

type StripeResponse = { sessionId: string; url: string };
type RazorpayResponse = {
  subscriptionId: string;
  razorpayKeyId: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  prefill?: { email?: string; name?: string; contact?: string };
};

export async function startStripeCheckout(planId: string): Promise<void> {
  const origin = window.location.origin;
  const { data, error } = await aimAuth.functions.invoke<StripeResponse>(
    "create-stripe-checkout",
    {
      body: {
        planId,
        successUrl: `${origin}/subscribe?status=success`,
        cancelUrl: `${origin}/subscribe?status=cancelled`,
      },
    },
  );
  if (error) throw error;
  if (!data?.url) throw new Error("Could not start checkout. Please try again.");
  window.location.href = data.url;
}

let razorpayScriptPromise: Promise<void> | null = null;
function loadRazorpayScript(): Promise<void> {
  if (typeof window !== "undefined" && (window as unknown as { Razorpay?: unknown }).Razorpay) {
    return Promise.resolve();
  }
  if (razorpayScriptPromise) return razorpayScriptPromise;
  razorpayScriptPromise = new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = "https://checkout.razorpay.com/v1/checkout.js";
    s.onload = () => resolve();
    s.onerror = () => {
      razorpayScriptPromise = null;
      reject(new Error("Failed to load Razorpay. Check your connection."));
    };
    document.body.appendChild(s);
  });
  return razorpayScriptPromise;
}

export async function startRazorpayCheckout(
  planId: string,
  onComplete: () => void,
  onDismiss?: () => void,
): Promise<void> {
  const { data, error } = await aimAuth.functions.invoke<RazorpayResponse>(
    "create-razorpay-subscription",
    { body: { planId } },
  );
  if (error) throw error;
  if (!data?.subscriptionId || !data?.razorpayKeyId) {
    throw new Error("Could not start Razorpay checkout. Please try again.");
  }

  await loadRazorpayScript();
  const Razorpay = (window as unknown as { Razorpay: new (o: unknown) => { open: () => void } })
    .Razorpay;

  const rzp = new Razorpay({
    key: data.razorpayKeyId,
    subscription_id: data.subscriptionId,
    name: data.name || "Analytics India Magazine",
    description: data.description,
    prefill: data.prefill ?? {},
    theme: { color: "#f5c518" },
    handler: () => onComplete(),
    modal: { ondismiss: () => onDismiss?.() },
  });
  rzp.open();
}
