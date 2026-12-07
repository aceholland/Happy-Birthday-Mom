const POLAROID_KEY = 'susmita_polaroid_scrapbook_v1';

export function loadPolaroids() {
  try {
    const raw = window.localStorage.getItem(POLAROID_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (_) {
    return [];
  }
}

export function savePolaroids(list) {
  try {
    window.localStorage.setItem(POLAROID_KEY, JSON.stringify(list));
    return true;
  } catch (_) {
    return false;
  }
}

