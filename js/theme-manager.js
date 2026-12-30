/* =========================================================
   My Work — Theme Manager (Light / Dark / System)
   ========================================================= */

import { storage } from './storage.js';

const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');

function resolveTheme(pref) {
  if (pref === 'system') {
    return mediaQuery.matches ? 'dark' : 'light';
  }
  return pref === 'dark' ? 'dark' : 'light';
}

function applyTheme(pref) {
  const resolved = resolveTheme(pref);
  document.documentElement.setAttribute('data-theme', resolved);
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) {
    meta.setAttribute('content', resolved === 'dark' ? '#0F172A' : '#2563EB');
  }
  window.dispatchEvent(new CustomEvent('mw:themechange', { detail: { preference: pref, resolved } }));
}

export const themeManager = {
  init() {
    const pref = this.getPreference();
    applyTheme(pref);
    mediaQuery.addEventListener('change', () => {
      if (this.getPreference() === 'system') {
        applyTheme('system');
      }
    });
  },

  getPreference() {
    const pref = storage.getLocal(storage.KEYS.THEME, 'light');
    return ['light', 'dark', 'system'].includes(pref) ? pref : 'light';
  },

  getResolved() {
    return resolveTheme(this.getPreference());
  },

  setPreference(pref) {
    const valid = ['light', 'dark', 'system'].includes(pref) ? pref : 'light';
    storage.setLocal(storage.KEYS.THEME, valid);
    applyTheme(valid);
  },

  toggleQuick() {
    const current = this.getResolved();
    this.setPreference(current === 'dark' ? 'light' : 'dark');
  }
};
