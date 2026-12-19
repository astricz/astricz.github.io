import { DISCORD_COPIED_LABEL, useDiscordAction } from "@/hooks/useDiscordAction";

// Both labels share one grid cell, so the button keeps its size when the text changes.
export default function DiscordButton({ settings, label, shortLabel, className = "" }) {
  const username = settings?.discord_username?.trim() || "";
  const userId = settings?.discord_user_id?.trim() || "";
  const { copied, failed, copy, href } = useDiscordAction({ username, userId });

  const base = `inline-grid place-items-center rounded-lg bg-foreground font-semibold text-background transition-transform duration-150 active:scale-[0.97] ${className}`;
  const idle = shortLabel ? (
    <>
      <span className="sm:hidden">{shortLabel}</span>
      <span className="hidden sm:inline">{label}</span>
    </>
  ) : (
    label
  );

  if (href) {
    return (
      <a href={href} target="_blank" rel="noreferrer" className={base}>
        <span>{idle}</span>
      </a>
    );
  }

  const done = copied || failed;
  const doneText = failed ? `Add ${username}` : DISCORD_COPIED_LABEL;

  return (
    <button type="button" onClick={copy} className={base}>
      <span className={`col-start-1 row-start-1 ${done ? "invisible" : ""}`}>{idle}</span>
      <span className={`col-start-1 row-start-1 ${done ? "" : "invisible"}`} aria-live="polite">
        {shortLabel ? (
          <>
            <span className="sm:hidden">{failed ? username : "Copied!"}</span>
            <span className="hidden sm:inline">{doneText}</span>
          </>
        ) : (
          doneText
        )}
      </span>
    </button>
  );
}
