/**
 * BYTEBIT – Storage layer (LocalStorage & SessionStorage)
 * -------------------------------------------------------
 * All browser storage goes through these functions so that a future
 * backend (PHP/MySQL, REST API, etc.) can replace them without touching
 * the UI or business logic.
 *
 * Safety features:
 *  - Detects when storage is unavailable (private mode, blocked cookies,
 *    sandboxed iframes) and falls back to in-memory storage for the visit.
 *  - Recovers from malformed / tampered JSON by discarding the bad value.
 *  - Optional validator per read to reject data with the wrong shape.
 *  - Never stores passwords, PINs, OTPs or government credentials.
 */
(function (BB) {
  'use strict';

  const PREFIX = 'bytebit.v1.';

  const KEYS = {
    // LocalStorage (persistent, this browser only)
    CART: 'cart',
    ORDERS: 'orders',
    SERVICE_REQUESTS: 'serviceRequests',
    RECENTLY_VIEWED: 'recentlyViewed',
    PRODUCT_PREFS: 'productPreferences',
    CHECKOUT_PREFS: 'checkoutPreferences', // saved only with customer consent
    // SessionStorage (cleared when the tab closes)
    BROWSE_STATE: 'browseState',
    CHECKOUT_DRAFT: 'checkoutDraft',
    SERVICE_REQUEST_DRAFT: 'serviceRequestDraft'
  };

  const TEMPORARY_KEYS = [KEYS.BROWSE_STATE, KEYS.CHECKOUT_DRAFT, KEYS.SERVICE_REQUEST_DRAFT];

  const memoryFallback = { local: {}, session: {} };

  function testStorage(type) {
    try {
      const s = window[type];
      const k = '__bytebit_test__';
      s.setItem(k, '1');
      s.removeItem(k);
      return true;
    } catch (e) {
      return false;
    }
  }

  const available = {
    local: testStorage('localStorage'),
    session: testStorage('sessionStorage')
  };

  function getStore(scope) {
    if (scope === 'session') return available.session ? window.sessionStorage : null;
    return available.local ? window.localStorage : null;
  }

  /**
   * Save any JSON-serialisable value.
   * @returns {boolean} true when written to real browser storage.
   */
  function saveData(key, value, scope = 'local') {
    const fullKey = PREFIX + key;
    let json;
    try {
      json = JSON.stringify(value);
    } catch (e) {
      console.error('[Bytebit storage] Could not serialise', key, e);
      return false;
    }
    const store = getStore(scope);
    if (store) {
      try {
        store.setItem(fullKey, json);
        return true;
      } catch (e) {
        // Quota exceeded or storage disabled mid-session.
        console.warn('[Bytebit storage] Write failed, using memory fallback for', key, e);
      }
    }
    memoryFallback[scope][fullKey] = json;
    return false;
  }

  /**
   * Load a value. Returns `fallback` when missing, malformed or invalid.
   * @param {Function} [validate] optional (value) => boolean shape check.
   */
  function loadData(key, fallback = null, scope = 'local', validate) {
    const fullKey = PREFIX + key;
    let raw = null;
    const store = getStore(scope);
    try {
      raw = store ? store.getItem(fullKey) : null;
    } catch (e) {
      raw = null;
    }
    if (raw == null && Object.prototype.hasOwnProperty.call(memoryFallback[scope], fullKey)) {
      raw = memoryFallback[scope][fullKey];
    }
    if (raw == null) return fallback;

    let parsed;
    try {
      parsed = JSON.parse(raw);
    } catch (e) {
      console.warn('[Bytebit storage] Malformed data discarded for', key);
      removeData(key, scope);
      return fallback;
    }
    if (typeof validate === 'function' && !validate(parsed)) {
      console.warn('[Bytebit storage] Unexpected data shape discarded for', key);
      removeData(key, scope);
      return fallback;
    }
    return parsed;
  }

  function removeData(key, scope = 'local') {
    const fullKey = PREFIX + key;
    const store = getStore(scope);
    try {
      if (store) store.removeItem(fullKey);
    } catch (e) {
      /* ignore */
    }
    delete memoryFallback[scope][fullKey];
  }

  /** Clear temporary session data (browsing state, form drafts). */
  function clearTemporaryData() {
    TEMPORARY_KEYS.forEach((k) => removeData(k, 'session'));
  }

  BB.Storage = {
    KEYS,
    saveData,
    loadData,
    removeData,
    clearTemporaryData,
    isPersistent: () => available.local,
    isSessionAvailable: () => available.session
  };
})(window.BB = window.BB || {});
