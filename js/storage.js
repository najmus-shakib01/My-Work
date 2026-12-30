/* =========================================================
   My Work — LocalStorage & SessionStorage Service
   ========================================================= */

const KEYS = {
  THEME: 'mw_theme',
  LAST_VISIT_AT: 'mw_last_visit_at',
  LAST_ACTIVE_DATE: 'mw_last_active_date',
  DAILY_BANNER_SHOWN_DATE: 'mw_daily_banner_shown_date',
  SIDEBAR_COLLAPSED: 'mw_sidebar_collapsed',
  USER_NAME: 'mw_user_name',
  TEMP_FILTERS: 'mw_temp_filters',
  NAV_CONTEXT: 'mw_nav_context',
  PUSH_SUBSCRIPTION: 'mw_push_subscription'
};

export const storage = {
  KEYS,

  getLocal(key, fallback = null) {
    try {
      const raw = localStorage.getItem(key);
      if (raw === null) return fallback;
      try {
        return JSON.parse(raw);
      } catch {
        return raw;
      }
    } catch {
      return fallback;
    }
  },

  setLocal(key, value) {
    try {
      const serialized = typeof value === 'string' ? value : JSON.stringify(value);
      localStorage.setItem(key, serialized);
      return true;
    } catch {
      return false;
    }
  },

  removeLocal(key) {
    try {
      localStorage.removeItem(key);
      return true;
    } catch {
      return false;
    }
  },

  getSession(key, fallback = null) {
    try {
      const raw = sessionStorage.getItem(key);
      if (raw === null) return fallback;
      try {
        return JSON.parse(raw);
      } catch {
        return raw;
      }
    } catch {
      return fallback;
    }
  },

  setSession(key, value) {
    try {
      const serialized = typeof value === 'string' ? value : JSON.stringify(value);
      sessionStorage.setItem(key, serialized);
      return true;
    } catch {
      return false;
    }
  },

  clearSession() {
    try {
      sessionStorage.clear();
      return true;
    } catch {
      return false;
    }
  },

  clearTemporaryData() {
    this.clearSession();
    this.removeLocal(KEYS.DAILY_BANNER_SHOWN_DATE);
    this.removeLocal(KEYS.SIDEBAR_COLLAPSED);
  },

  clearAppCookies() {
    // Only accessible non-HttpOnly cookies belonging to the current origin can be cleared.
    try {
      const cookies = document.cookie ? document.cookie.split(';') : [];
      let cleared = 0;
      for (const cookie of cookies) {
        const eqIdx = cookie.indexOf('=');
        const name = (eqIdx > -1 ? cookie.slice(0, eqIdx) : cookie).trim();
        if (!name) continue;
        document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/`;
        cleared++;
      }
      return cleared;
    } catch {
      return 0;
    }
  }
};
