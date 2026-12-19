import { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import ImageField from "@/components/admin/ImageField";
import { pageItems } from "@/lib/admin";

const BLANK = {
  logo_dark_url: "",
  logo_white_url: "",
  discord_username: "",
  discord_user_id: "",
  socials: [],
};

export default function SettingsForm() {
  const [form, setForm] = useState(null);
  const [recordId, setRecordId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    (async () => {
      try {
        const res = await base44.entities.SiteSettings.list({ sort: "-updated_date", limit: 1 });
        const record = pageItems(res)[0];
        setRecordId(record?.id || null);
        setForm({
          ...BLANK,
          logo_dark_url: record?.logo_dark_url || "",
          logo_white_url: record?.logo_white_url || "",
          discord_username: record?.discord_username || "",
          discord_user_id: record?.discord_user_id || "",
          socials: (record?.socials || []).map((social) => ({
            label: social?.label || "",
            url: social?.url || "",
          })),
        });
      } catch {
        setError("Could not load settings.");
        setForm(BLANK);
      }
    })();
  }, []);

  const set = (key, value) => {
    setSaved(false);
    setForm((current) => ({ ...current, [key]: value }));
  };

  const setSocial = (index, key, value) => {
    const socials = form.socials.map((social, i) =>
      i === index ? { ...social, [key]: value } : social
    );
    set("socials", socials);
  };

  const save = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    const payload = {
      logo_dark_url: form.logo_dark_url || "",
      logo_white_url: form.logo_white_url || "",
      discord_username: form.discord_username?.trim() || "",
      discord_user_id: form.discord_user_id?.trim() || "",
      socials: (form.socials || []).filter((social) => social.url?.trim()),
    };
    try {
      if (recordId) await base44.entities.SiteSettings.update(recordId, payload);
      else {
        const created = await base44.entities.SiteSettings.create(payload);
        setRecordId(created.id);
      }
      setSaved(true);
    } catch {
      setError("Could not save. Try again.");
    } finally {
      setSaving(false);
    }
  };

  if (!form) return <p className="text-sm text-muted-foreground">Loading…</p>;

  return (
    <form onSubmit={save} className="space-y-6">
      <div className="space-y-4 rounded-lg border border-border bg-card p-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <ImageField
            label="Dark logo"
            value={form.logo_dark_url}
            onChange={(url) => set("logo_dark_url", url)}
            hint="Shown when the page text is dark."
          />
          <ImageField
            label="White logo"
            value={form.logo_white_url}
            onChange={(url) => set("logo_white_url", url)}
            hint="Shown when the page text is light."
          />
        </div>
        <label className="space-y-1">
          <span className="block text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
            Discord name
          </span>
          <Input
            value={form.discord_username}
            onChange={(e) => set("discord_username", e.target.value)}
            placeholder="astricz"
          />
        </label>
        <label className="space-y-1">
          <span className="block text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
            Discord user ID (optional)
          </span>
          <Input
            value={form.discord_user_id}
            onChange={(e) => set("discord_user_id", e.target.value)}
            placeholder="123456789012345678"
          />
          <span className="block text-xs text-muted-foreground">
            Fill this in and the Discord button opens your profile instead of copying your name.
          </span>
        </label>
      </div>

      <div className="space-y-3 rounded-lg border border-border bg-card p-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-sm font-medium">Social links</p>
            <p className="text-xs text-muted-foreground">Links with an empty address are hidden.</p>
          </div>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => set("socials", [...form.socials, { label: "", url: "" }])}
          >
            Add link
          </Button>
        </div>
        {form.socials.length === 0 && (
          <p className="text-xs text-muted-foreground">No social links yet.</p>
        )}
        {form.socials.map((social, index) => (
          <div key={index} className="flex flex-wrap items-end gap-2">
            <label className="flex-1 space-y-1">
              <span className="block text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                Label
              </span>
              <Input
                value={social.label}
                onChange={(e) => setSocial(index, "label", e.target.value)}
                placeholder="YouTube"
              />
            </label>
            <label className="flex-[2] space-y-1">
              <span className="block text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                Link
              </span>
              <Input
                value={social.url}
                onChange={(e) => setSocial(index, "url", e.target.value)}
                placeholder="https://"
              />
            </label>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={() => set("socials", form.socials.filter((_, i) => i !== index))}
            >
              Remove
            </Button>
          </div>
        ))}
      </div>

      {error && <p className="text-sm text-destructive">{error}</p>}

      <div className="flex items-center gap-3">
        <Button type="submit" disabled={saving}>
          {saving ? "Saving…" : "Save settings"}
        </Button>
        {saved && <span className="text-sm text-primary">Saved</span>}
      </div>
    </form>
  );
}