import { useCallback, useEffect, useState } from "react";
import SiteHeader from "@/components/site/SiteHeader";
import Hero from "@/components/site/Hero";
import AllWork from "@/components/site/AllWork";
import ProcessSection from "@/components/site/ProcessSection";
import ContactSection from "@/components/site/ContactSection";
import { useAuth } from "@/lib/AuthContext";

const FEATURED_COUNT = 5;
const DEFAULT_DISCORD = "astricz";

export default function PortfolioPage({ settings, thumbnails = [] }) {
  const [index, setIndex] = useState(0);
  const { user, isAuthenticated } = useAuth();
  const isAdmin = isAuthenticated && user?.role === "admin";

  const work = thumbnails.filter((thumb) => thumb.image_url);
  const featured = work.slice(0, FEATURED_COUNT);
  const count = featured.length;
  const current = featured[index] || null;

  // The Discord buttons always work, even before the name is filled in on the settings page.
  const site = {
    ...settings,
    discord_username: settings?.discord_username?.trim() || DEFAULT_DISCORD,
  };

  const step = useCallback(
    (delta) => {
      if (count > 1) setIndex((i) => (i + delta + count) % count);
    },
    [count]
  );

  useEffect(() => {
    const onKey = (event) => {
      if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      if (event.target.closest?.("input, textarea, select, [role='dialog']")) return;
      step(event.key === "ArrowRight" ? 1 : -1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [step]);

  const showAllWork = work.length >= 2;

  return (
    <div className="page-shell min-h-screen bg-background text-foreground">
      <div className="mx-auto w-full max-w-[1464px] px-5 sm:px-8">
        <div className="site-frame">
          <SiteHeader settings={site} showAllWork={showAllWork} />
          <main>
            <Hero
              items={featured}
              index={index}
              onSelect={setIndex}
              onStep={step}
              showPlaceholders={isAdmin}
            />
            {showAllWork && <AllWork items={work} />}
            <ProcessSection />
            <ContactSection settings={site} lightUrl={current?.image_url} />
          </main>
        </div>
      </div>
    </div>
  );
}
