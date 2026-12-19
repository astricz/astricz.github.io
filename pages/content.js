// The site's content lives in content.json, which the admin page edits.
import content from "./content.json";

export const settings = content.settings;

// The first five published thumbnails show at the top of the page.
export const thumbnails = content.thumbnails
  .filter((thumb) => thumb.published !== false && thumb.image_url)
  .map((thumb) => ({ id: thumb.image_url, ...thumb }));
