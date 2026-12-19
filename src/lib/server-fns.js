import { createServerFn } from "@tanstack/react-start";

const DEFAULT_SETTINGS = {
  logo_dark_url: "",
  logo_white_url: "",
  discord_username: "",
  socials: [],
};

function pageItems(res) {
  if (!res) return [];
  if (Array.isArray(res)) return res;
  return res.items ?? [];
}

export const getSiteContent = createServerFn({ method: "GET" }).handler(async ({ context }) => {
  const base44 = context.getBase44();

  const [thumbs, settings] = await Promise.all([
    base44.entities.Thumbnail.filter({ published: true }, { sort: "display_order", limit: 200 }),
    base44.entities.SiteSettings.list({ sort: "-updated_date", limit: 1 }),
  ]);

  const record = pageItems(settings)[0];

  return {
    thumbnails: pageItems(thumbs),
    settings: record ? { ...DEFAULT_SETTINGS, ...record } : DEFAULT_SETTINGS,
  };
});