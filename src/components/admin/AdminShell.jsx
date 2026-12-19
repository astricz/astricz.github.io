import { Link } from "@tanstack/react-router";
import { useAuth } from "@/lib/AuthContext";
import DiscordReminder from "@/components/admin/DiscordReminder";

const TABS = [
  { to: "/admin", label: "Thumbnails", exact: true },
  { to: "/admin/settings", label: "Settings" },
];

const TAB_BASE =
  "rounded-md px-3 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-foreground/70 transition-colors hover:text-primary outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background";
const TAB_ACTIVE =
  "rounded-md px-3 py-2 text-xs font-semibold uppercase tracking-[0.14em] bg-primary text-primary-foreground";

export default function AdminShell({ children }) {
  const { logout } = useAuth();

  return (
    <div className="paper-surface min-h-screen bg-background text-foreground">
      <header className="border-b border-border">
        <div className="mx-auto flex w-full max-w-5xl flex-wrap items-center justify-between gap-3 px-5 py-4">
          <div className="flex flex-wrap items-center gap-4">
            <Link to="/admin" className="font-body text-base font-semibold tracking-tight">
              Astricz admin
            </Link>
            <nav className="flex flex-wrap gap-1" aria-label="Admin sections">
              {TABS.map((tab) => (
                <Link
                  key={tab.to}
                  to={tab.to}
                  activeOptions={{ exact: tab.exact }}
                  className={TAB_BASE}
                  activeProps={{ className: TAB_ACTIVE }}
                >
                  {tab.label}
                </Link>
              ))}
            </nav>
          </div>
          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="rounded-sm text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground outline-none hover:text-primary focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              View site
            </Link>
            <button
              type="button"
              onClick={logout}
              className="rounded-md border border-border px-3 py-2 text-xs font-semibold uppercase tracking-[0.14em] outline-none transition-colors hover:border-primary hover:text-primary focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              Sign out
            </button>
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-5xl px-5 py-8">
        <DiscordReminder />
        {children}
      </main>
    </div>
  );
}