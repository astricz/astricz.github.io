import { createFileRoute, Link, Outlet } from "@tanstack/react-router";
import { useAuth } from "@/lib/AuthContext";
import AdminShell from "@/components/admin/AdminShell";

export const Route = createFileRoute("/_authed/admin")({
  component: AdminLayout,
});

function AdminLayout() {
  const { user } = Route.useRouteContext();
  const { logout } = useAuth();

  if (user?.role !== "admin") {
    return (
      <div className="paper-surface mx-auto flex min-h-screen w-full max-w-md flex-col items-center justify-center gap-4 bg-background px-6 text-center text-foreground">
        <h1 className="font-body text-2xl font-semibold tracking-tight">This area is private</h1>
        <p className="text-sm text-muted-foreground">
          The admin area is limited to the site owner.
        </p>
        <div className="flex gap-3">
          <Link
            to="/"
            className="rounded-md border border-border px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-foreground"
          >
            Back to site
          </Link>
          <button
            type="button"
            onClick={logout}
            className="rounded-md bg-primary px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-primary-foreground"
          >
            Sign out
          </button>
        </div>
      </div>
    );
  }

  return <AdminShell user={user}><Outlet /></AdminShell>;
}