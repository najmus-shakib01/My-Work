/* =========================================================
   My Work — Notification Manager
   Level 1: Local Notification API + IndexedDB Center
   Level 2: Web Push subscription architecture (ready for server)
   ========================================================= */

import * as db from './database.js';
import { generateId } from './utils.js';
import { storage } from './storage.js';

let notificationsCache = [];
const listeners = new Set();

function emit() {
  for (const fn of listeners) {
    try { fn(notificationsCache); } catch {}
  }
}

export const notificationManager = {
  subscribe(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  },

  async load() {
    notificationsCache = await db.getNotifications();
    emit();
    return notificationsCache;
  },

  getAll() {
    return notificationsCache;
  },

  getUnreadCount() {
    return notificationsCache.filter((n) => !n.read).length;
  },

  async add({ type = 'general', title, message, taskId = null, id = null, showBrowser = true }) {
    const settings = (await db.getSettings()) || db.DEFAULT_SETTINGS;
    if (!settings.notificationsEnabled && type !== 'general') {
      return null;
    }

    const entry = {
      id: id || generateId('notif'),
      type,
      title,
      message,
      taskId,
      read: false,
      createdAt: Date.now()
    };

    await db.addNotification(entry);
    notificationsCache = [entry, ...notificationsCache.filter((n) => n.id !== entry.id)];
    emit();

    if (showBrowser && settings.browserNotifications) {
      await this.showBrowserNotification(title, message, { taskId, tag: entry.id });
    }
    return entry;
  },

  async markAsRead(id) {
    const item = notificationsCache.find((n) => n.id === id);
    if (!item || item.read) return;
    item.read = true;
    await db.updateNotification(item);
    emit();
  },

  async markAllAsRead() {
    const unread = notificationsCache.filter((n) => !n.read);
    for (const item of unread) {
      item.read = true;
      await db.updateNotification(item);
    }
    emit();
  },

  async remove(id) {
    await db.deleteNotification(id);
    notificationsCache = notificationsCache.filter((n) => n.id !== id);
    emit();
  },

  async clearAll() {
    await db.clearNotifications();
    notificationsCache = [];
    emit();
  },

  getPermissionStatus() {
    if (!('Notification' in window)) return 'unsupported';
    return Notification.permission;
  },

  async requestPermission() {
    if (!('Notification' in window)) {
      return 'unsupported';
    }
    try {
      const result = await Notification.requestPermission();
      const settings = (await db.getSettings()) || db.DEFAULT_SETTINGS;
      await db.saveSettings({
        ...settings,
        browserNotifications: result === 'granted'
      });
      return result;
    } catch {
      return 'denied';
    }
  },

  async showBrowserNotification(title, body, data = {}) {
    if (!('Notification' in window) || Notification.permission !== 'granted') return false;
    const options = {
      body,
      icon: '/assets/icons/icon-192.png',
      badge: '/assets/icons/favicon-32.png',
      tag: data.tag || 'my-work-alert',
      data: { url: data.taskId ? `/tasks/${data.taskId}` : '/notifications' },
      lang: 'bn-BD'
    };

    try {
      if ('serviceWorker' in navigator) {
        const reg = await navigator.serviceWorker.ready;
        if (reg && typeof reg.showNotification === 'function') {
          await reg.showNotification(title, options);
          return true;
        }
      }
      new Notification(title, options);
      return true;
    } catch {
      return false;
    }
  },

  /**
   * Level 2 Web Push Integration Readiness
   * Stores subscription endpoint payload once a VAPID public key + backend server are configured.
   */
  async subscribeToWebPush(vapidPublicKey) {
    if (!vapidPublicKey) {
      return {
        ok: false,
        reason: 'missing_vapid_key',
        message: 'ভবিষ্যৎ Web Push সার্ভারের জন্য VAPID পাবলিক কী এখনো কনফিগার করা হয়নি।'
      };
    }
    if (!('serviceWorker' in navigator) || !('PushManager' in window)) {
      return {
        ok: false,
        reason: 'unsupported',
        message: 'এই ব্রাউজারে Web Push সমর্থিত নয়।'
      };
    }
    try {
      const reg = await navigator.serviceWorker.ready;
      const sub = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(vapidPublicKey)
      });
      const json = sub.toJSON();
      storage.setLocal(storage.KEYS.PUSH_SUBSCRIPTION, json);
      return { ok: true, subscription: json };
    } catch (err) {
      return { ok: false, reason: 'subscribe_failed', message: err.message };
    }
  },

  getSavedPushSubscription() {
    return storage.getLocal(storage.KEYS.PUSH_SUBSCRIPTION, null);
  }
};

function urlBase64ToUint8Array(base64String) {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const raw = atob(base64);
  const out = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) {
    out[i] = raw.charCodeAt(i);
  }
  return out;
}
