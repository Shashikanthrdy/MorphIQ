import assert from 'node:assert/strict';
import {
  clearAllMorphIQStorage,
  getStorageItem,
  removeStorageItem,
  setStorageItem,
} from './storage.js';

const values = new Map();
globalThis.window = {
  localStorage: {
    getItem: (key) => values.get(key) ?? null,
    setItem(key, value) {
      values.set(key, value);
      this[key] = value;
    },
    removeItem(key) {
      values.delete(key);
      delete this[key];
    },
  },
};

assert.equal(setStorageItem('morphiq_preferences', { theme: 'dark' }), true);
assert.deepEqual(getStorageItem('morphiq_preferences'), { theme: 'dark' });
assert.deepEqual(getStorageItem('missing', { safe: true }), { safe: true });
values.set('unrelated', 'keep');
clearAllMorphIQStorage();
assert.equal(values.has('morphiq_preferences'), false);
assert.equal(values.has('unrelated'), true);
assert.equal(removeStorageItem('unrelated'), true);

Object.defineProperty(globalThis, 'window', {
  configurable: true,
  value: Object.defineProperty({}, 'localStorage', {
    get() {
      throw new Error('Storage is blocked');
    },
  }),
});
assert.equal(getStorageItem('blocked', 'fallback'), 'fallback');
assert.equal(setStorageItem('blocked', {}), false);
assert.equal(removeStorageItem('blocked'), false);
assert.doesNotThrow(clearAllMorphIQStorage);

delete globalThis.window;
console.log('ALL STORAGE AVAILABILITY AND PERSISTENCE TESTS PASSED.');
