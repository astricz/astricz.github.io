// Everything on the GitHub Pages version of the site.
// To add a thumbnail: put a 1280x720 image in pages/public/thumbnails, then add a line here.
// The first five show at the top. Optional fields: creator_name, video_url, before_image_url.

export const settings = {
  logo_white_url: "/logo-white.png",
  discord_username: "astricz",
  discord_user_id: "", // add your ID and the buttons open your Discord profile instead of copying
  socials: [], // example: { label: "YouTube", url: "https://youtube.com/@yourname" }
};

export const thumbnails = [
  { title: "How I made 100B on DonutSMP", image_url: "/thumbnails/donutsmp-100b.jpg" },
  { title: "Minecraft Bingo", image_url: "/thumbnails/bingo.jpg" },
  { title: "Admin Abuse", image_url: "/thumbnails/admin-abuse.jpg" },
  { title: "The Purge", image_url: "/thumbnails/the-purge.jpg" },
  { title: "King", image_url: "/thumbnails/king.jpg" },
  { title: "Guess the Pro", image_url: "/thumbnails/guess-the-pro.jpg" },
].map((thumb) => ({ id: thumb.image_url, ...thumb }));
