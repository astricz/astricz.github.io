import { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import ImageField from "@/components/admin/ImageField";

const BLANK = {
  title: "",
  creator_name: "",
  video_url: "",
  image_url: "",
  before_image_url: "",
  published: true,
};

export default function ThumbnailForm({ thumb, onSaved, onCancel }) {
  const [form, setForm] = useState(() => ({
    ...BLANK,
    title: thumb?.title || "",
    creator_name: thumb?.creator_name || "",
    video_url: thumb?.video_url || "",
    image_url: thumb?.image_url || "",
    before_image_url: thumb?.before_image_url || "",
    published: thumb ? thumb.published !== false : true,
  }));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const set = (key, value) => setForm((current) => ({ ...current, [key]: value }));

  const save = async (event) => {
    event.preventDefault();
    if (!form.image_url) {
      setError("Add the thumbnail image first.");
      return;
    }
    setSaving(true);
    setError("");
    const payload = {
      title: form.title.trim(),
      creator_name: form.creator_name?.trim() || "",
      video_url: form.video_url?.trim() || "",
      image_url: form.image_url,
      before_image_url: form.before_image_url || "",
      published: !!form.published,
    };
    try {
      if (thumb?.id) await base44.entities.Thumbnail.update(thumb.id, payload);
      else await base44.entities.Thumbnail.create(payload);
      onSaved();
    } catch {
      setError("Could not save. Try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={save} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="space-y-1">
          <span className="block text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
            Title
          </span>
          <Input value={form.title} onChange={(e) => set("title", e.target.value)} required />
        </label>
        <label className="space-y-1">
          <span className="block text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
            Creator name
          </span>
          <Input value={form.creator_name} onChange={(e) => set("creator_name", e.target.value)} />
        </label>
        <label className="space-y-1">
          <span className="block text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
            Video link
          </span>
          <Input
            value={form.video_url}
            onChange={(e) => set("video_url", e.target.value)}
            placeholder="https://"
          />
        </label>
        <label className="flex items-center gap-2 pt-6 text-sm">
          <input
            type="checkbox"
            className="h-4 w-4 accent-primary"
            checked={!!form.published}
            onChange={(e) => set("published", e.target.checked)}
          />
          Published
        </label>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <ImageField
          label="Thumbnail"
          value={form.image_url}
          onChange={(url) => set("image_url", url)}
          hint="16:9 image. It is shown uncropped."
        />
        <ImageField
          label="Before image (optional)"
          value={form.before_image_url}
          onChange={(url) => set("before_image_url", url)}
          hint="Adds a before/after slider in the large view."
        />
      </div>

      {error && <p className="text-sm text-destructive">{error}</p>}

      <div className="flex gap-2">
        <Button type="submit" disabled={saving}>
          {saving ? "Saving…" : "Save thumbnail"}
        </Button>
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  );
}