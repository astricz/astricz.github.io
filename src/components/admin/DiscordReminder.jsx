import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { base44 } from "@/api/base44Client";
import { pageItems } from "@/lib/admin";

// Shown while the Discord name is empty: the top-bar button then has nothing to copy.
export default function DiscordReminder() {
  const [empty, setEmpty] = useState(false);

  useEffect(() => {
    base44.entities.SiteSettings.list({ sort: "-updated_date", limit: 1 })
      .then((res) => setEmpty(!pageItems(res)[0]?.discord_username?.trim()))
      .catch(() => {});
  }, []);

  if (!empty) return null;

  return (
    <p className="mb-6 border border-border bg-card px-4 py-3 text-sm">
      Your Discord name is empty, so the “Message me on Discord” button has nothing to copy.{" "}
      <Link to="/admin/settings" className="font-semibold underline">
        Add it in Settings
      </Link>
      .
    </p>
  );
}