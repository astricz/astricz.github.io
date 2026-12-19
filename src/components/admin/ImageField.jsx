import { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Image } from "@/components/ui/image";

export default function ImageField({ label, value, onChange, hint }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const upload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setBusy(true);
    setError("");
    try {
      const { file_url } = await base44.integrations.Core.UploadPublicFile({ file });
      onChange(file_url);
    } catch {
      setError("Upload failed. Try again.");
    } finally {
      setBusy(false);
      event.target.value = "";
    }
  };

  return (
    <div className="space-y-2">
      <span className="block text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
        {label}
      </span>
      {value ? (
        <div className="flex items-center gap-3">
          <Image
            src={value}
            alt=""
            className="h-16 w-28 rounded border border-border object-cover"
          />
          <button
            type="button"
            onClick={() => onChange("")}
            className="rounded-md border border-border px-3 py-2 text-xs font-semibold uppercase tracking-[0.14em] outline-none transition-colors hover:border-primary hover:text-primary focus-visible:ring-2 focus-visible:ring-primary"
          >
            Remove
          </button>
        </div>
      ) : null}
      <input
        type="file"
        accept="image/*"
        onChange={upload}
        disabled={busy}
        className="block w-full text-xs text-muted-foreground file:mr-3 file:cursor-pointer file:rounded-md file:border file:border-border file:bg-transparent file:px-3 file:py-2 file:text-xs file:font-semibold file:uppercase file:tracking-[0.14em] file:text-foreground"
      />
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
      {busy && <p className="text-xs text-primary">Uploading…</p>}
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}