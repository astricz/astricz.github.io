export function pageItems(res) {
  if (!res) return [];
  if (Array.isArray(res)) return res;
  return res.items ?? [];
}