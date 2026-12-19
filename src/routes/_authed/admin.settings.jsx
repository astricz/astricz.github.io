import { createFileRoute } from "@tanstack/react-router";
import SettingsForm from "@/components/admin/SettingsForm";

export const Route = createFileRoute("/_authed/admin/settings")({
  component: SettingsPage,
});

function SettingsPage() {
  return (
    <div>
      <h1 className="font-body text-2xl font-semibold tracking-tight">Settings</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Logos, Discord name and social links.
      </p>
      <div className="mt-6">
        <SettingsForm />
      </div>
    </div>
  );
}