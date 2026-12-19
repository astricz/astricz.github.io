import { useEffect, useRef, useState } from "react";
import { DragDropContext, Draggable, Droppable } from "@hello-pangea/dnd";
import { base44 } from "@/api/base44Client";
import { Image } from "@/components/ui/image";
import { Button } from "@/components/ui/button";
import ThumbnailForm from "@/components/admin/ThumbnailForm";
import { pageItems } from "@/lib/admin";

export default function ThumbnailAdminList() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [creating, setCreating] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const fileRef = useRef(null);

  const load = async () => {
    try {
      const res = await base44.entities.Thumbnail.list({ sort: "display_order", limit: 200 });
      setItems(pageItems(res));
      setError("");
    } catch {
      setError("Could not load thumbnails.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const uploadMany = async (event) => {
    const files = Array.from(event.target.files || []);
    if (!files.length) return;
    setUploading(true);
    setError("");
    try {
      let nextOrder = items.length
        ? Math.max(...items.map((item) => Number(item.display_order) || 0)) + 1
        : 0;
      const records = [];
      for (const file of files) {
        const { file_url } = await base44.integrations.Core.UploadPublicFile({ file });
        records.push({
          title: file.name.replace(/\.[^.]+$/, ""),
          image_url: file_url,
          published: true,
          display_order: nextOrder++,
        });
      }
      await base44.entities.Thumbnail.bulkCreate(records);
      await load();
    } catch {
      setError("Upload failed. Try again.");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const onDragEnd = async (result) => {
    if (!result.destination || result.destination.index === result.source.index) return;
    const next = Array.from(items);
    const [moved] = next.splice(result.source.index, 1);
    next.splice(result.destination.index, 0, moved);
    setItems(next);
    try {
      await base44.entities.Thumbnail.bulkUpdate(
        next.map((item, index) => ({ id: item.id, display_order: index }))
      );
    } catch {
      setError("Could not save the new order.");
      load();
    }
  };

  const setPublished = async (thumb, value) => {
    try {
      await base44.entities.Thumbnail.update(thumb.id, { published: value });
      await load();
    } catch {
      setError("Could not update published.");
    }
  };

  const remove = async (thumb) => {
    if (!window.confirm(`Delete "${thumb.title || "this thumbnail"}"?`)) return;
    try {
      await base44.entities.Thumbnail.delete(thumb.id);
      await load();
    } catch {
      setError("Could not delete.");
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3 rounded-lg border border-border bg-card p-4">
        <div className="flex-1">
          <p className="text-sm font-medium">Add thumbnails</p>
          <p className="text-xs text-muted-foreground">
            Pick several files at once. Each one starts published with its file name as the title.
          </p>
        </div>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          multiple
          onChange={uploadMany}
          disabled={uploading}
          className="text-xs text-muted-foreground file:mr-3 file:cursor-pointer file:rounded-md file:border file:border-border file:bg-transparent file:px-3 file:py-2 file:text-xs file:font-semibold file:uppercase file:tracking-[0.14em] file:text-foreground"
        />
        <Button type="button" variant="outline" onClick={() => setCreating((v) => !v)}>
          {creating ? "Close" : "Add one by hand"}
        </Button>
      </div>

      {uploading && <p className="text-xs text-primary">Uploading…</p>}
      {error && <p className="text-sm text-destructive">{error}</p>}

      {creating && (
        <div className="rounded-lg border border-border bg-card p-4">
          <ThumbnailForm
            onSaved={async () => {
              setCreating(false);
              await load();
            }}
            onCancel={() => setCreating(false)}
          />
        </div>
      )}

      {loading ? (
        <p className="text-sm text-muted-foreground">Loading…</p>
      ) : items.length === 0 ? (
        <p className="rounded-lg border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
          No thumbnails yet. Upload a few above.
        </p>
      ) : (
        <DragDropContext onDragEnd={onDragEnd}>
          <Droppable droppableId="thumbnail-list">
            {(dropProvided) => (
              <div
                ref={dropProvided.innerRef}
                {...dropProvided.droppableProps}
                className="space-y-2"
              >
                {items.map((thumb, index) => (
                  <Draggable key={thumb.id} draggableId={thumb.id} index={index}>
                    {(provided) => (
                      <div
                        ref={provided.innerRef}
                        {...provided.draggableProps}
                        className="rounded-lg border border-border bg-card"
                      >
                        <div className="flex flex-wrap items-center gap-3 p-3">
                          <span
                            {...provided.dragHandleProps}
                            aria-label="Drag to reorder"
                            className="cursor-grab rounded border border-border px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground"
                          >
                            Drag
                          </span>
                          <Image
                            src={thumb.image_url}
                            alt=""
                            className="h-12 w-20 rounded border border-border object-cover"
                          />
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-medium">{thumb.title || "Untitled"}</p>
                            <p className="truncate text-xs text-muted-foreground">
                              {thumb.creator_name || "No creator name"}
                            </p>
                          </div>
                          <label className="flex items-center gap-2 text-xs text-muted-foreground">
                            <input
                              type="checkbox"
                              className="h-4 w-4 accent-primary"
                              checked={!!thumb.published}
                              onChange={(e) => setPublished(thumb, e.target.checked)}
                            />
                            Published
                          </label>
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => setEditingId(editingId === thumb.id ? null : thumb.id)}
                          >
                            {editingId === thumb.id ? "Close" : "Edit"}
                          </Button>
                          <Button type="button" size="sm" variant="ghost" onClick={() => remove(thumb)}>
                            Delete
                          </Button>
                        </div>
                        {editingId === thumb.id && (
                          <div className="border-t border-border p-4">
                            <ThumbnailForm
                              thumb={thumb}
                              onSaved={async () => {
                                setEditingId(null);
                                await load();
                              }}
                              onCancel={() => setEditingId(null)}
                            />
                          </div>
                        )}
                      </div>
                    )}
                  </Draggable>
                ))}
                {dropProvided.placeholder}
              </div>
            )}
          </Droppable>
        </DragDropContext>
      )}
    </div>
  );
}