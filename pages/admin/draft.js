// Stands in for the Base44 client. The admin screens call it exactly as before, but changes are
// kept in a draft on this page until Publish sends them to GitHub.
import { loadContent, previewUrl, publish } from "./github";
import { prepareImage } from "./images";

let base = null; // what is on GitHub: { commit, fileSha, content }
let settings = null;
let thumbnails = [];
let nextId = 1;
let status = { changed: false };
const uploads = new Map(); // site path -> base64, waiting to be published
const paths = new Map(); // preview address -> site path
const listeners = new Set();

const copy = (value) => JSON.parse(JSON.stringify(value));
const IMAGE_KEYS = ["image_url", "before_image_url", "logo_dark_url", "logo_white_url"];

function mapImages(record, change) {
  const next = { ...record };
  for (const key of IMAGE_KEYS) if (next[key]) next[key] = change(next[key]);
  return next;
}

const toPreview = (url) => {
  const preview = previewUrl(base.commit, url);
  paths.set(preview, url);
  return preview;
};
const toPath = (url) => paths.get(url) ?? url;

function currentContent() {
  const ordered = [...thumbnails].sort((a, b) => a.display_order - b.display_order);
  return {
    settings: mapImages(settings, toPath),
    thumbnails: ordered.map(({ id: _id, display_order: _order, ...thumb }) => mapImages(thumb, toPath)),
  };
}

function notify() {
  const changed = JSON.stringify(currentContent()) !== JSON.stringify(base.content);
  status = { changed };
  listeners.forEach((listener) => listener());
}

function reset() {
  const content = copy(base.content);
  settings = mapImages(content.settings, toPreview);
  thumbnails = content.thumbnails.map((thumb, index) => ({
    ...mapImages(thumb, toPreview),
    id: `t${nextId++}`,
    display_order: index,
  }));
  uploads.clear();
}

export const draft = {
  subscribe(listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
  status: () => status,
  async open(key) {
    base = await loadContent(key);
    reset();
    notify();
  },
  discard() {
    reset();
    notify();
  },
  async publish(key) {
    const content = currentContent();
    const commit = await publish(key, { base, content, uploads });
    base = await loadContent(key);
    uploads.clear();
    notify();
    return commit;
  },
};

const clean = (thumb) => ({
  title: "",
  creator_name: "",
  video_url: "",
  image_url: "",
  before_image_url: "",
  published: true,
  ...thumb,
});

function add(record) {
  const last = Math.max(-1, ...thumbnails.map((thumb) => thumb.display_order));
  const thumb = { ...clean(record), id: `t${nextId++}`, display_order: record.display_order ?? last + 1 };
  thumbnails.push(thumb);
  return thumb;
}

function change(id, values) {
  thumbnails = thumbnails.map((thumb) => (thumb.id === id ? { ...thumb, ...values } : thumb));
}

export const base44 = {
  entities: {
    Thumbnail: {
      list: async () => copy([...thumbnails].sort((a, b) => a.display_order - b.display_order)),
      async create(record) {
        const thumb = add(record);
        notify();
        return copy(thumb);
      },
      async bulkCreate(records) {
        records.forEach(add);
        notify();
      },
      async update(id, values) {
        change(id, values);
        notify();
      },
      async bulkUpdate(records) {
        records.forEach(({ id, ...values }) => change(id, values));
        notify();
      },
      async delete(id) {
        thumbnails = thumbnails.filter((thumb) => thumb.id !== id);
        notify();
      },
    },
    SiteSettings: {
      list: async () => [{ id: "settings", ...copy(settings) }],
      async update(_id, values) {
        settings = { ...settings, ...values };
        notify();
      },
    },
  },
  integrations: {
    Core: {
      async UploadPublicFile({ file }) {
        const image = await prepareImage(file);
        uploads.set(image.url, image.base64);
        paths.set(image.preview, image.url);
        return { file_url: image.preview };
      },
    },
  },
};
