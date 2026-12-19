// The GitHub key stays in this browser. It is only ever sent to api.github.com.
const KEY = "astricz-admin-key";

export const savedKey = () => sessionStorage.getItem(KEY) || localStorage.getItem(KEY) || "";

export function saveKey(key, remember) {
  (remember ? localStorage : sessionStorage).setItem(KEY, key);
}

export function forgetKey() {
  sessionStorage.removeItem(KEY);
  localStorage.removeItem(KEY);
}

export function signOut() {
  // Reloading clears the draft too. If there are unpublished changes the browser asks first.
  const key = savedKey();
  const remembered = Boolean(localStorage.getItem(KEY));
  forgetKey();
  window.location.reload();
  // Still here a moment later means "stay on the page" was chosen, so the sign-in is put back.
  setTimeout(() => key && saveKey(key, remembered), 1500);
}
