/* =========================================================
   My Work — PWA Manager (Install Prompt, SW, Offline)
   ========================================================= */

let deferredPrompt = null;
const listeners = new Set();

function emit() {
  for (const fn of listeners) {
    try { fn(pwaManager.getState()); } catch {}
  }
}

export const pwaManager = {
  subscribe(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  },

  init() {
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      deferredPrompt = e;
      emit();
    });

    window.addEventListener('appinstalled', () => {
      deferredPrompt = null;
      emit();
    });

    window.addEventListener('online', emit);
    window.addEventListener('offline', emit);

    if ('serviceWorker' in navigator) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('/service-worker.js').catch(() => {
          // SW registration failed silently in unsupported contexts (e.g. file://)
        });
      });
    }
  },

  isInstalled() {
    return (
      window.matchMedia('(display-mode: standalone)').matches ||
      window.navigator.standalone === true
    );
  },

  isIOS() {
    return /iphone|ipad|ipod/i.test(window.navigator.userAgent);
  },

  canInstall() {
    return Boolean(deferredPrompt) && !this.isInstalled();
  },

  getState() {
    return {
      installed: this.isInstalled(),
      canInstall: this.canInstall(),
      isIOS: this.isIOS(),
      online: navigator.onLine
    };
  },

  async promptInstall() {
    if (!deferredPrompt) return { outcome: 'unavailable' };
    deferredPrompt.prompt();
    const result = await deferredPrompt.userChoice;
    deferredPrompt = null;
    emit();
    return result;
  },

  async clearCaches() {
    if (!('caches' in window)) return 0;
    const keys = await caches.keys();
    await Promise.all(keys.map((key) => caches.delete(key)));
    return keys.length;
  }
};
