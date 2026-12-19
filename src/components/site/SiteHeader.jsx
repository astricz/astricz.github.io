import { Image } from "@/components/ui/image";
import DiscordButton from "@/components/site/DiscordButton";

export default function SiteHeader({ settings, showAllWork = true }) {
  const logo = settings?.logo_white_url?.trim();
  const linkClass = "hidden text-base font-medium underline-offset-8 hover:underline sm:inline";

  return (
    <header className="relative z-20 flex h-20 items-center justify-between gap-4 lg:h-[104px]">
      <a href="#top" className="flex shrink-0 items-center" aria-label="Astricz, back to top">
        {logo ? (
          <Image
            src={logo}
            alt="Astricz"
            fittingType="fit"
            loading="eager"
            className="h-14 w-auto object-contain lg:h-20"
          />
        ) : (
          <span className="text-2xl font-bold tracking-tight">Astricz</span>
        )}
      </a>

      <nav className="flex items-center gap-7" aria-label="Sections">
        {showAllWork && (
          <a href="#work" className={linkClass}>
            All work
          </a>
        )}
        <a href="#process" className={linkClass}>
          Process
        </a>
        <DiscordButton
          settings={settings}
          label="Message me on Discord"
          shortLabel="Discord"
          className="px-5 py-3 text-base"
        />
      </nav>
    </header>
  );
}
