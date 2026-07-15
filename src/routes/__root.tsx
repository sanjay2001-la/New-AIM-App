import { QueryClient, QueryClientProvider, useQueryClient } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { useEffect } from "react";

import appCss from "../styles.css?url";
import { BottomTabBar, TopBar } from "@/components/MobileShell";
import { aimAuth } from "@/integrations/aim/auth-client";

function NotFoundComponent() {
  return (
    <div className="flex min-h-[80dvh] items-center justify-center px-6">
      <div className="text-center">
        <h1 className="text-6xl font-black text-foreground">404</h1>
        <p className="mt-2 text-sm text-muted-foreground">This story doesn't exist.</p>
        <Link to="/" className="mt-4 inline-block rounded-full bg-primary text-primary-foreground px-4 py-2 text-sm font-semibold">
          Back to feed
        </Link>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: Error; reset: () => void }) {
  const router = useRouter();
  return (
    <div className="flex min-h-[80dvh] items-center justify-center px-6">
      <div className="max-w-sm text-center">
        <h1 className="text-lg font-semibold">Something went wrong</h1>
        <p className="mt-2 text-sm text-muted-foreground">{error.message}</p>
        <button
          onClick={() => { router.invalidate(); reset(); }}
          className="mt-4 rounded-full bg-primary text-primary-foreground px-4 py-2 text-sm font-semibold"
        >
          Try again
        </button>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1, viewport-fit=cover" },
      { name: "theme-color", content: "#f5c518" },
      { title: "AIM Mobile — Analytics India Magazine" },
      { name: "description", content: "Read the latest AI, analytics and data science stories from Analytics India Magazine on your phone." },
      { property: "og:title", content: "AIM Mobile — Analytics India Magazine" },
      { property: "og:description", content: "AI, analytics and data science news on the go." },
      { property: "og:type", content: "website" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "icon", type: "image/png", href: "/aim-logo.png" },
      { rel: "apple-touch-icon", href: "/aim-logo.png" },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "" },
      { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Source+Serif+4:opsz,wght@8..60,400;8..60,600;8..60,700;8..60,800&display=swap" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function AuthSync() {
  const queryClient = useQueryClient();
  useEffect(() => {
    const { data: { subscription } } = aimAuth.auth.onAuthStateChange(() => {
      queryClient.invalidateQueries();
    });
    return () => subscription.unsubscribe();
  }, [queryClient]);
  return null;
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  return (
    <QueryClientProvider client={queryClient}>
      <AuthSync />
      <div className="min-h-dvh flex flex-col">
        <TopBar />
        <main
          className="flex-1"
          style={{ paddingBottom: "calc(56px + var(--safe-bottom))" }}
        >
          <Outlet />
        </main>
        <BottomTabBar />
      </div>
    </QueryClientProvider>
  );
}
