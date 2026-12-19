import { useCallback, useEffect, useState } from "react";
import AdminShell from "@/components/admin/AdminShell";
import SettingsForm from "@/components/admin/SettingsForm";
import ThumbnailAdminList from "@/components/admin/ThumbnailAdminList";
import { useScreen } from "../stubs/router";
import { draft } from "./draft";
import { checkCanWrite } from "./github";
import PublishBar from "./PublishBar";
import { forgetKey, savedKey, saveKey } from "./session";
import SignIn from "./SignIn";

function Screen({ title, intro, children }) {
  return (
    <div className="pb-28">
      <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
      <p className="mt-1 text-sm text-muted-foreground">{intro}</p>
      <div className="mt-6">{children}</div>
    </div>
  );
}

export default function AdminApp() {
  const [key, setKey] = useState("");
  const [busy, setBusy] = useState(() => Boolean(savedKey()));
  const [error, setError] = useState("");
  const [version, setVersion] = useState(0); // changes when a draft is thrown away, so the forms start over
  const screen = useScreen();

  const signIn = useCallback(async (candidate, remember) => {
    setBusy(true);
    setError("");
    try {
      await checkCanWrite(candidate);
      await draft.open(candidate);
      if (remember !== undefined) saveKey(candidate, remember);
      setKey(candidate);
    } catch (problem) {
      if (problem.status === 401) forgetKey();
      setError(problem.message || "Could not sign in. Try again.");
    } finally {
      setBusy(false);
    }
  }, []);

  useEffect(() => {
    const saved = savedKey();
    if (saved) signIn(saved);
  }, [signIn]);

  if (!key) return <SignIn onSignIn={signIn} error={error} busy={busy} />;

  return (
    <>
      <AdminShell key={version}>
        {screen === "/admin/settings" ? (
          <Screen title="Settings" intro="Logos, Discord name and social links.">
            <SettingsForm />
          </Screen>
        ) : (
          <Screen
            title="Thumbnails"
            intro="Drag to change the order. The first five published ones show at the top of the site."
          >
            <ThumbnailAdminList />
          </Screen>
        )}
      </AdminShell>
      <div className="paper-surface text-foreground">
        <PublishBar
          siteKey={key}
          onDiscard={() => {
            draft.discard();
            setVersion((current) => current + 1);
          }}
        />
      </div>
    </>
  );
}
