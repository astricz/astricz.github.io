import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Button } from "@/components/ui/button";
import { draft } from "./draft";
import { isLive, REPO } from "./github";

const CHECK_EVERY = 5000;
const GIVE_UP_AFTER = 5 * 60 * 1000;

export default function PublishBar({ siteKey, onDiscard }) {
  const { changed } = useSyncExternalStore(draft.subscribe, draft.status);
  const [phase, setPhase] = useState("idle"); // idle, sending, building, live, slow
  const [error, setError] = useState("");
  const timer = useRef(null);

  useEffect(() => () => clearTimeout(timer.current), []);

  useEffect(() => {
    if (!changed) return undefined;
    const warn = (event) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [changed]);

  const waitUntilLive = (commit, started) => {
    timer.current = setTimeout(async () => {
      if (await isLive(commit)) setPhase("live");
      else if (Date.now() - started > GIVE_UP_AFTER) setPhase("slow");
      else waitUntilLive(commit, started);
    }, CHECK_EVERY);
  };

  const send = async () => {
    clearTimeout(timer.current);
    setError("");
    setPhase("sending");
    try {
      const commit = await draft.publish(siteKey);
      setPhase("building");
      waitUntilLive(commit, Date.now());
    } catch (problem) {
      setPhase("idle");
      setError(problem.message || "Could not publish. Try again.");
    }
  };

  if (!changed && phase === "idle" && !error) return null;

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card">
      <div className="mx-auto flex w-full max-w-5xl flex-wrap items-center justify-between gap-3 px-5 py-4">
        <p role="status" className="text-base font-medium">
          {error ? (
            <span className="text-destructive">{error}</span>
          ) : phase === "sending" ? (
            "Sending to GitHub…"
          ) : changed ? (
            "You have changes that aren't on the site yet."
          ) : phase === "building" ? (
            "Published. It will be live in about a minute."
          ) : phase === "live" ? (
            <>
              It&apos;s live.{" "}
              <a href="/" target="_blank" rel="noreferrer" className="underline underline-offset-4">
                See the site
              </a>
            </>
          ) : (
            <>
              This is taking longer than usual.{" "}
              <a
                href={`https://github.com/${REPO}/actions`}
                target="_blank"
                rel="noreferrer"
                className="underline underline-offset-4"
              >
                Check it on GitHub
              </a>
            </>
          )}
        </p>
        {changed && (
          <div className="flex gap-2">
            <Button
              type="button"
              variant="outline"
              disabled={phase === "sending"}
              onClick={() => {
                if (!window.confirm("Throw away every change since you last published?")) return;
                setError("");
                onDiscard();
              }}
            >
              Discard
            </Button>
            <Button type="button" disabled={phase === "sending"} onClick={send}>
              Publish
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
