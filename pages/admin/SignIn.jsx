import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const NEW_KEY_URL =
  "https://github.com/settings/personal-access-tokens/new?" +
  new URLSearchParams({
    name: "Portfolio admin",
    description: "Lets the admin page change astricz.github.io",
    target_name: "astricz",
    expires_in: "90",
    contents: "write",
  });

export default function SignIn({ onSignIn, error, busy }) {
  const [key, setKey] = useState("");
  const [remember, setRemember] = useState(false);

  return (
    <main className="paper-surface flex min-h-screen items-center justify-center bg-background px-5 py-10 text-foreground">
      <form
        className="w-full max-w-md space-y-6"
        onSubmit={(event) => {
          event.preventDefault();
          if (key.trim()) onSignIn(key.trim(), remember);
        }}
      >
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Astricz admin</h1>
          <p className="mt-2 text-base text-muted-foreground">
            Sign in with a GitHub key that can only change this site.
          </p>
        </div>

        <label className="block space-y-2">
          <span className="block text-base font-medium">GitHub key</span>
          <Input
            type="password"
            value={key}
            onChange={(event) => setKey(event.target.value)}
            placeholder="github_pat_…"
            autoComplete="off"
            spellCheck={false}
            className="h-11 bg-card text-base"
          />
        </label>

        <label className="flex items-center gap-3 text-base">
          <input
            type="checkbox"
            className="h-4 w-4 accent-primary"
            checked={remember}
            onChange={(event) => setRemember(event.target.checked)}
          />
          Stay signed in on this computer
        </label>

        {error && (
          <p role="alert" className="text-base text-destructive">
            {error}
          </p>
        )}

        <Button type="submit" disabled={busy || !key.trim()} className="h-11 w-full text-base">
          {busy ? "Checking…" : "Sign in"}
        </Button>

        <div className="border-t border-border pt-5 text-base">
          <p className="font-medium">Don&apos;t have a key yet?</p>
          <ol className="mt-2 list-decimal space-y-1.5 pl-5 text-muted-foreground">
            <li>
              <a
                href={NEW_KEY_URL}
                target="_blank"
                rel="noreferrer"
                className="font-medium text-foreground underline underline-offset-4"
              >
                Open the GitHub key page
              </a>{" "}
              while signed in as astricz.
            </li>
            <li>
              Under Repository access, choose <b>Only select repositories</b>, then{" "}
              <b>astricz.github.io</b>.
            </li>
            <li>
              Check that Contents is set to <b>Read and write</b>.
            </li>
            <li>Generate it, copy it and paste it above. Don&apos;t share it with anyone.</li>
          </ol>
        </div>
      </form>
    </main>
  );
}
