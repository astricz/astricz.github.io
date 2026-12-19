import { createFileRoute } from "@tanstack/react-router";
import ThumbnailAdminList from "@/components/admin/ThumbnailAdminList";

export const Route = createFileRoute("/_authed/admin/")({
  component: ThumbnailsPage,
});

function ThumbnailsPage() {
  return (
    <div>
      <h1 className="font-body text-2xl font-semibold tracking-tight">Thumbnails</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Upload, order and publish the work shown on the site.
      </p>
      <div className="mt-6">
        <ThumbnailAdminList />
      </div>
    </div>
  );
}