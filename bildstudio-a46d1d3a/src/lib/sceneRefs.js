const KEY = "bildstudio:refs-last";
const LIMIT = 8;

// The last used references, newest first; sets are only comfort, this row is the real choice.
export const loadRecentRefs = () => {
  try {
    const list = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(list) ? list.filter((entry) => typeof entry === "string").slice(0, LIMIT) : [];
  } catch {
    return [];
  }
};

export const rememberRef = (id) => {
  const next = [id, ...loadRecentRefs().filter((entry) => entry !== id)].slice(0, LIMIT);
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // storage can be blocked; the row simply stays as it was
  }
  return next;
};