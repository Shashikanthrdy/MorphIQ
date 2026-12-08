const STORAGE_PREFIX = 'morphiq_';

export const STORAGE_KEYS = {
  PREFERENCES: `${STORAGE_PREFIX}preferences`,
  INTENT_HISTORY: `${STORAGE_PREFIX}intent_history`,
  ACTIVE_INTENT: `${STORAGE_PREFIX}active_intent`,
  PERSONALIZATION: `${STORAGE_PREFIX}personalization`,
  NOTIFICATIONS: `${STORAGE_PREFIX}notifications`,
  SAVED_WORKSPACES: `${STORAGE_PREFIX}saved_workspaces`,
};

/**
 * Safely read and parse a JSON value from localStorage.
 * Returns fallbackValue when the key is missing, storage is unavailable, or JSON is invalid.
 */
export function getStorageItem(key, fallbackValue = null) {
  if (typeof window === 'undefined') return fallbackValue;

  try {
    const storage = window.localStorage;
    if (!storage) return fallbackValue;
    const raw = storage.getItem(key);
    if (raw === null) return fallbackValue;
    return JSON.parse(raw);
  } catch {
    return fallbackValue;
  }
}

/**
 * Safely serialize and write a value to localStorage.
 */
export function setStorageItem(key, value) {
  if (typeof window === 'undefined') return false;

  try {
    const storage = window.localStorage;
    if (!storage) return false;
    storage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

/**
 * Remove a single key from localStorage.
 */
export function removeStorageItem(key) {
  if (typeof window === 'undefined') return false;

  try {
    const storage = window.localStorage;
    if (!storage) return false;
    storage.removeItem(key);
    return true;
  } catch {
    return false;
  }
}

/**
 * Clear all MorphIQ-namespaced keys from localStorage.
 */
export function clearAllMorphIQStorage() {
  if (typeof window === 'undefined') return;

  try {
    const storage = window.localStorage;
    if (!storage) return;
    Object.keys(storage)
      .filter((k) => k.startsWith(STORAGE_PREFIX))
      .forEach((k) => storage.removeItem(k));
  } catch {
    // Ignore storage access errors in restricted environments
  }
}
