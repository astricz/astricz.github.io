import { createFileRoute } from "@tanstack/react-router";
import PortfolioPage from "@/components/site/PortfolioPage";
import { getSiteContent } from "@/lib/server-fns";

export const Route = createFileRoute("/")({
  loader: () => getSiteContent(),
  head: ({ loaderData }) => {
    const first = loaderData?.thumbnails?.[0];
    const meta = [
      { title: "Astricz | Minecraft Thumbnail Artist" },
      {
        name: "description",
        content: "Minecraft thumbnails by Astricz. See the work, then message on Discord.",
      },
      { property: "og:title", content: "Astricz | Minecraft Thumbnail Artist" },
      { property: "og:description", content: "Minecraft thumbnails by Astricz." },
      { property: "og:type", content: "website" },
    ];
    if (first?.image_url) meta.push({ property: "og:image", content: first.image_url });
    return { meta };
  },
  component: Home,
});

function Home() {
  const { settings, thumbnails } = Route.useLoaderData();
  return <PortfolioPage settings={settings} thumbnails={thumbnails} />;
}