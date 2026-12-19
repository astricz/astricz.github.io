// Reads and writes the site's files in its GitHub repo.
export const REPO = "astricz/astricz.github.io";
const API = `https://api.github.com/repos/${REPO}`;
const CONTENT = "pages/content.json";
const PUBLIC = "pages/public";

export class GitHubError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

async function call(key, path, { method = "GET", body } = {}) {
  let response;
  try {
    response = await fetch(API + path, {
      method,
      cache: "no-store",
      headers: {
        Accept: "application/vnd.github+json",
        Authorization: `Bearer ${key}`,
        "X-GitHub-Api-Version": "2022-11-28",
      },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new GitHubError(0, "Could not reach GitHub. Check your internet and try again.");
  }
  if (response.ok) return response.json();
  if (response.status === 401) {
    throw new GitHubError(401, "GitHub didn't accept that key. It may be mistyped or expired.");
  }
  if (response.status === 403 || response.status === 404) {
    throw new GitHubError(
      response.status,
      `That key can't change this site. It needs "Contents: Read and write" on ${REPO}.`
    );
  }
  throw new GitHubError(response.status, `GitHub returned an error (${response.status}). Try again.`);
}

const decode = (base64) =>
  new TextDecoder().decode(Uint8Array.from(atob(base64.replace(/\s/g, "")), (c) => c.charCodeAt(0)));

// Reading a public repo works with any key, so writing is tested with a small loose file that nothing uses.
export const checkCanWrite = (key) =>
  call(key, "/git/blobs", { method: "POST", body: { content: "key check", encoding: "utf-8" } });

export async function loadContent(key, branch = "main") {
  const ref = await call(key, `/git/ref/heads/${branch}`);
  const commit = ref.object.sha;
  const file = await call(key, `/contents/${CONTENT}?ref=${commit}`);
  return { commit, fileSha: file.sha, content: JSON.parse(decode(file.content)) };
}

const imagePaths = (content) =>
  new Set(
    [
      content.settings.logo_dark_url,
      content.settings.logo_white_url,
      ...content.thumbnails.flatMap((thumb) => [thumb.image_url, thumb.before_image_url]),
    ].filter((url) => url?.startsWith("/thumbnails/"))
  );

// One commit holds everything: new images, removed images and the new content.
export async function publish(key, { base, content, uploads }, branch = "main") {
  const ref = await call(key, `/git/ref/heads/${branch}`);
  const parent = ref.object.sha;
  if (parent !== base.commit) {
    const file = await call(key, `/contents/${CONTENT}?ref=${parent}`);
    if (file.sha !== base.fileSha) {
      throw new GitHubError(
        409,
        "The site was changed somewhere else since you opened this page. Reload to get the latest version, then make your changes again."
      );
    }
  }

  const used = imagePaths(content);
  const tree = [];
  for (const [url, base64] of uploads) {
    if (!used.has(url)) continue;
    const blob = await call(key, "/git/blobs", {
      method: "POST",
      body: { content: base64, encoding: "base64" },
    });
    tree.push({ path: PUBLIC + url, mode: "100644", type: "blob", sha: blob.sha });
  }
  for (const url of imagePaths(base.content)) {
    if (!used.has(url)) tree.push({ path: PUBLIC + url, mode: "100644", type: "blob", sha: null });
  }
  tree.push({
    path: CONTENT,
    mode: "100644",
    type: "blob",
    content: JSON.stringify(content, null, 2) + "\n",
  });

  const parentCommit = await call(key, `/git/commits/${parent}`);
  const newTree = await call(key, "/git/trees", {
    method: "POST",
    body: { base_tree: parentCommit.tree.sha, tree },
  });
  const commit = await call(key, "/git/commits", {
    method: "POST",
    body: { message: "Update the portfolio from the admin page", tree: newTree.sha, parents: [parent] },
  });
  await call(key, `/git/refs/heads/${branch}`, {
    method: "PATCH",
    body: { sha: commit.sha, force: false },
  });
  return commit.sha;
}

// Published images are shown straight from the commit, so they appear before the site has rebuilt.
export const previewUrl = (commit, url) =>
  url?.startsWith("/") ? `https://raw.githubusercontent.com/${REPO}/${commit}/${PUBLIC}${url}` : url;

export async function isLive(commit) {
  try {
    const response = await fetch(`/version.json?t=${Date.now()}`, { cache: "no-store" });
    return (await response.json()).commit === commit;
  } catch {
    return false;
  }
}
