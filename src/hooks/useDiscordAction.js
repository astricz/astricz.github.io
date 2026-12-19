import { useEffect, useRef, useState } from "react";

export const DISCORD_COPIED_LABEL = "Copied! Add me on Discord";

// The clipboard API is blocked in some frames, so a selection copy stands in for it.
async function copyText(text) {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // falls through to the selection copy
  }
  try {
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.top = "0";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(area);
    return ok;
  } catch {
    return false;
  }
}

// Copies the Discord name for three seconds, or opens the profile when a user ID is set.
export function useDiscordAction({ username = "", userId = "" }) {
  const [copied, setCopied] = useState(false);
  const [failed, setFailed] = useState(false);
  const timer = useRef(null);

  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = async () => {
    if (!username) return;
    const ok = await copyText(username);
    // If the browser blocks copying, the button shows the name so it can still be typed in.
    setCopied(ok);
    setFailed(!ok);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      setCopied(false);
      setFailed(false);
    }, 3000);
  };

  return {
    copied,
    failed,
    copy,
    href: userId ? `https://discord.com/users/${userId}` : null,
  };
}