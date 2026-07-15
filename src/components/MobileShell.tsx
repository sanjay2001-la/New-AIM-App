import { Link, useLocation, useNavigate } from "@tanstack/react-router";
import { Home, LayoutGrid, Bookmark, User, Calendar } from "lucide-react";
import aimLogo from "@/assets/aim-logo.png";

const tabs = [
  { to: "/", label: "Home", icon: Home, match: (p: string) => p === "/" },
  { to: "/categories", label: "Topics", icon: LayoutGrid, match: (p: string) => p.startsWith("/categor") },
  { to: "/events", label: "Events", icon: Calendar, match: (p: string) => p.startsWith("/events") },
  { to: "/bookmarks", label: "Saved", icon: Bookmark, match: (p: string) => p.startsWith("/bookmarks") },
  { to: "/profile", label: "Profile", icon: User, match: (p: string) => p.startsWith("/profile") || p.startsWith("/login") },
] as const;

export function BottomTabBar() {
  const { pathname } = useLocation();
  // Hide tab bar on article and event detail views for immersive read
  if (pathname.startsWith("/article/") || pathname.startsWith("/events/")) return null;

  return (
    <nav
      className="fixed bottom-0 inset-x-0 z-40 bg-background/90 backdrop-blur-lg border-t border-border"
      style={{ paddingBottom: "var(--safe-bottom)" }}
    >
      <ul className="grid grid-cols-5">
        {tabs.map((t) => {
          const active = t.match(pathname);
          const Icon = t.icon;
          return (
            <li key={t.to}>
              <Link
                to={t.to}
                className="flex flex-col items-center justify-center gap-0.5 h-14 text-[11px] font-medium"
              >
                <Icon
                  className={`h-5 w-5 transition-colors ${active ? "text-foreground" : "text-muted-foreground"}`}
                  strokeWidth={active ? 2.4 : 1.8}
                />
                <span className={active ? "text-foreground" : "text-muted-foreground"}>
                  {t.label}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

export function TopBar() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  if (pathname.startsWith("/article/") || pathname === "/login") return null;

  return (
    <header
      className="sticky top-0 z-30 bg-background/85 backdrop-blur-lg border-b border-border"
      style={{ paddingTop: "var(--safe-top)" }}
    >
      <div className="flex items-center justify-between h-14 px-4">
        <Link to="/" className="flex items-center gap-2" aria-label="AIM home">
          <img src={aimLogo} alt="AIM" className="h-6 w-auto dark:invert" />
          <span className="text-muted-foreground font-normal text-sm">· Mobile</span>
        </Link>
        <button
          aria-label="Search"
          onClick={() => navigate({ to: "/search" })}
          className="h-9 w-9 grid place-items-center rounded-full hover:bg-muted active:bg-muted"
        >
          <SearchIcon />
        </button>
      </div>
    </header>
  );
}

function SearchIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="11" cy="11" r="7" />
      <line x1="21" y1="21" x2="16.65" y2="16.65" />
    </svg>
  );
}
