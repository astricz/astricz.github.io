import AmbientLight from "@/components/site/AmbientLight";
import DiscordButton from "@/components/site/DiscordButton";

export default function ContactSection({ settings, lightUrl }) {
  const username = settings?.discord_username?.trim() || "";
  const hasProfile = Boolean(settings?.discord_user_id?.trim());
  const socials = (settings?.socials || []).filter((social) => social?.url?.trim());

  return (
    <section id="contact" className="relative isolate scroll-mt-8 pb-28 pt-40 lg:pb-36 lg:pt-52">
      {/* The page ends in the light of whichever thumbnail is showing at the top. */}
      <AmbientLight url={lightUrl} className="is-floor -inset-x-[20%] -bottom-[30%] top-[55%]" />

      <div className="relative z-10">
        <h2 className="text-2xl font-semibold sm:text-3xl">Got a video coming up?</h2>
        <p className="contact-name mt-3 break-words font-bold">@{username}</p>

        <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-5">
          <DiscordButton
            settings={settings}
            label={hasProfile ? "Open my Discord" : "Copy my Discord name"}
            className="px-7 py-4 text-lg"
          />
          {socials.map((social) => (
            <a
              key={`${social.label}-${social.url}`}
              href={social.url}
              target="_blank"
              rel="noreferrer"
              className="text-lg font-medium underline-offset-8 hover:underline"
            >
              {social.label || social.url}
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
