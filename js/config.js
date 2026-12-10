/**
 * BYTEBIT DIGITAL SOLUTIONS – Business configuration & shared utilities
 * ---------------------------------------------------------------------
 * Edit the values in BB.Config to update business details site-wide.
 * Everything that displays contact info, the WhatsApp number, hours,
 * social links or delivery fees reads from here.
 */
(function (BB) {
  'use strict';

  BB.Config = {
    business: {
      name: 'BYTEBIT DIGITAL SOLUTIONS',
      shortName: 'Bytebit',
      tagline: 'Simple. Fast. Reliable.',
      location: 'This N That Business Arcade, Kitisuru, Kenya',
      phone: '0113971965',
      phoneDisplay: '0113 971 965',
      whatsapp: '0108316930',
      whatsappDisplay: '+254 108 316930',
      // International format used for WhatsApp click-to-chat links (no +, no spaces).
      whatsappIntl: '254108316930',
      hours: 'Monday – Saturday, 9:00 AM – 8:30 PM',
      hoursClosed: 'Sunday: Closed',
      email: '' // Add a business email here if you have one.
    },

    currency: 'KES',

    /**
     * Delivery fee in KES. Leave as null while delivery is priced per location:
     * checkout will then show "To be confirmed" and exclude it from totals.
     * Set a number (e.g. 200) to charge a flat delivery fee.
     */
    deliveryFee: null,

    /**
     * Social media links – configurable placeholders.
     * Replace '' with the full URL (e.g. 'https://facebook.com/bytebit').
     * Empty links show a "coming soon" notice instead of a dead link.
     */
    social: {
      facebook: '',
      instagram: '',
      tiktok: '',
      x: ''
    },

    /** Demonstration payment options (no payment is processed online). */
    paymentMethods: [
      { id: 'mpesa', label: 'M-Pesa', icon: 'bi-phone', note: 'Bytebit will share M-Pesa payment details when confirming your order.' },
      { id: 'bank', label: 'Bank transfer', icon: 'bi-bank', note: 'Bytebit will share bank details when confirming your order.' },
      { id: 'cash', label: 'Cash on collection', icon: 'bi-cash-coin', note: 'Pay in cash when you collect at the shop.' }
    ],

    /** Products added within this many days of the newest product count as "New". */
    newArrivalWindowDays: 10,

    /** How many items "Load more" reveals at a time. */
    pageSize: { products: 6, services: 9 },
    maxQuantity: 99,
    recentlyViewedLimit: 8
  };

  /* ------------------------------------------------------------------ */
  /* Shared utilities                                                    */
  /* ------------------------------------------------------------------ */
  const HTML_ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

  BB.Utils = {
    escapeHTML(value) {
      return String(value == null ? '' : value).replace(/[&<>"']/g, (c) => HTML_ESCAPES[c]);
    },

    formatKES(amount) {
      const n = Number(amount) || 0;
      return 'KES ' + n.toLocaleString('en-KE', { maximumFractionDigits: 0 });
    },

    /** Random uppercase alphanumeric code (no ambiguous characters). */
    randomCode(length = 4) {
      const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
      let out = '';
      const cryptoObj = window.crypto || window.msCrypto;
      if (cryptoObj && cryptoObj.getRandomValues) {
        const arr = new Uint32Array(length);
        cryptoObj.getRandomValues(arr);
        for (let i = 0; i < length; i++) out += chars[arr[i] % chars.length];
      } else {
        for (let i = 0; i < length; i++) out += chars[Math.floor(Math.random() * chars.length)];
      }
      return out;
    },

    /** YYMMDD date stamp used in references. */
    dateStamp(date = new Date()) {
      const y = String(date.getFullYear()).slice(-2);
      const m = String(date.getMonth() + 1).padStart(2, '0');
      const d = String(date.getDate()).padStart(2, '0');
      return y + m + d;
    },

    formatDateTime(iso) {
      try {
        return new Date(iso).toLocaleString('en-KE', { dateStyle: 'medium', timeStyle: 'short' });
      } catch (e) {
        return String(iso);
      }
    },

    /** Normalise Kenyan phone numbers; returns null when invalid. */
    normalisePhone(raw) {
      const cleaned = String(raw || '').replace(/[\s\-().]/g, '');
      if (/^0[17]\d{8}$/.test(cleaned)) return cleaned;
      if (/^\+?254[17]\d{8}$/.test(cleaned)) return '0' + cleaned.replace(/^\+?254/, '');
      return null;
    },

    isValidEmail(value) {
      return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(value || '').trim());
    },

    debounce(fn, wait = 200) {
      let t;
      return function (...args) {
        clearTimeout(t);
        t = setTimeout(() => fn.apply(this, args), wait);
      };
    },

    clampQty(value) {
      const n = parseInt(value, 10);
      if (!Number.isFinite(n) || n < 1) return 1;
      return Math.min(n, BB.Config.maxQuantity);
    },

    /**
     * Build an Unsplash image URL (free to use under the Unsplash License;
     * Unsplash asks sites to load images from its CDN, which we do here).
     * @param {string} id  e.g. 'photo-1527864550417-7fd91fc51a46'
     */
    unsplash(id, width = 800) {
      return `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=75`;
    },

    /** Simple app-wide event bus using DOM CustomEvents. */
    emit(name, detail) {
      document.dispatchEvent(new CustomEvent(name, { detail }));
    }
  };
})(window.BB = window.BB || {});
