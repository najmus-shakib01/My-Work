/* =========================================================
   My Work — IndexedDB Primary Persistent Storage
   Stores: tasks, notifications, reminderHistory, activity, settings
   ========================================================= */

const DB_NAME = 'MyWorkDB';
const DB_VERSION = 1;

export const DEFAULT_SETTINGS = {
  id: 'app_settings',
  userName: 'ব্যবহারকারী',
  notificationsEnabled: true,
  dailyInactivityReminder: true,
  threeDayReminder: true,
  deadlineReminder: true,
  reminderFrequencyDays: 3,
  browserNotifications: false,
  updatedAt: Date.now()
};

let dbInstance = null;

function requestToPromise(req) {
  return new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error('IndexedDB operation failed'));
  });
}

function getStore(storeName, mode = 'readonly') {
  if (!dbInstance) {
    throw new Error('ডেটাবেস এখনো প্রস্তুত হয়নি।');
  }
  const tx = dbInstance.transaction(storeName, mode);
  return tx.objectStore(storeName);
}

export async function initDB() {
  if (dbInstance) return dbInstance;

  if (!('indexedDB' in window)) {
    throw new Error('এই ব্রাউজারে IndexedDB সমর্থিত নয়।');
  }

  dbInstance = await new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);

    req.onupgradeneeded = (event) => {
      const db = event.target.result;

      if (!db.objectStoreNames.contains('tasks')) {
        const taskStore = db.createObjectStore('tasks', { keyPath: 'id' });
        taskStore.createIndex('status', 'status', { unique: false });
        taskStore.createIndex('priority', 'priority', { unique: false });
        taskStore.createIndex('dueDate', 'dueDate', { unique: false });
        taskStore.createIndex('createdAt', 'createdAt', { unique: false });
      }

      if (!db.objectStoreNames.contains('notifications')) {
        const notifStore = db.createObjectStore('notifications', { keyPath: 'id' });
        notifStore.createIndex('read', 'read', { unique: false });
        notifStore.createIndex('createdAt', 'createdAt', { unique: false });
      }

      if (!db.objectStoreNames.contains('reminderHistory')) {
        const remStore = db.createObjectStore('reminderHistory', { keyPath: 'key' });
        remStore.createIndex('taskId', 'taskId', { unique: false });
        remStore.createIndex('sentAt', 'sentAt', { unique: false });
      }

      if (!db.objectStoreNames.contains('activity')) {
        const actStore = db.createObjectStore('activity', { keyPath: 'id' });
        actStore.createIndex('createdAt', 'createdAt', { unique: false });
      }

      if (!db.objectStoreNames.contains('settings')) {
        db.createObjectStore('settings', { keyPath: 'id' });
      }
    };

    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error('IndexedDB খোলা যায়নি।'));
    req.onblocked = () => reject(new Error('অন্য একটি ট্যাব ডেটাবেস ব্যবহার করছে।'));
  });

  // Ensure default settings exist
  const existingSettings = await getSettings();
  if (!existingSettings) {
    await saveSettings(DEFAULT_SETTINGS);
  }

  return dbInstance;
}

/* ---------- Tasks ---------- */
export async function addTask(task) {
  await initDB();
  const store = getStore('tasks', 'readwrite');
  await requestToPromise(store.add(task));
  return task;
}

export async function getTasks() {
  await initDB();
  const store = getStore('tasks', 'readonly');
  const items = await requestToPromise(store.getAll());
  return (items || []).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
}

export async function getTaskById(id) {
  await initDB();
  const store = getStore('tasks', 'readonly');
  return requestToPromise(store.get(id));
}

export async function updateTask(task) {
  await initDB();
  const store = getStore('tasks', 'readwrite');
  await requestToPromise(store.put(task));
  return task;
}

export async function deleteTask(id) {
  await initDB();
  const store = getStore('tasks', 'readwrite');
  await requestToPromise(store.delete(id));
  return true;
}

export async function clearAllTasks() {
  await initDB();
  const store = getStore('tasks', 'readwrite');
  await requestToPromise(store.clear());
  return true;
}

/* ---------- Notifications ---------- */
export async function addNotification(notification) {
  await initDB();
  const store = getStore('notifications', 'readwrite');
  await requestToPromise(store.put(notification));
  return notification;
}

export async function getNotifications() {
  await initDB();
  const store = getStore('notifications', 'readonly');
  const items = await requestToPromise(store.getAll());
  return (items || []).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
}

export async function updateNotification(notification) {
  await initDB();
  const store = getStore('notifications', 'readwrite');
  await requestToPromise(store.put(notification));
  return notification;
}

export async function deleteNotification(id) {
  await initDB();
  const store = getStore('notifications', 'readwrite');
  await requestToPromise(store.delete(id));
  return true;
}

export async function clearNotifications() {
  await initDB();
  const store = getStore('notifications', 'readwrite');
  await requestToPromise(store.clear());
  return true;
}

/* ---------- Reminder History ---------- */
export async function getReminderHistoryItem(key) {
  await initDB();
  const store = getStore('reminderHistory', 'readonly');
  return requestToPromise(store.get(key));
}

export async function saveReminderHistoryItem(entry) {
  await initDB();
  const store = getStore('reminderHistory', 'readwrite');
  await requestToPromise(store.put(entry));
  return entry;
}

export async function getAllReminderHistory() {
  await initDB();
  const store = getStore('reminderHistory', 'readonly');
  return requestToPromise(store.getAll());
}

/* ---------- Activity ---------- */
export async function logActivity(entry) {
  await initDB();
  const store = getStore('activity', 'readwrite');
  await requestToPromise(store.put(entry));
  return entry;
}

export async function getActivities(limit = 20) {
  await initDB();
  const store = getStore('activity', 'readonly');
  const items = await requestToPromise(store.getAll());
  return (items || []).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)).slice(0, limit);
}

/* ---------- Settings ---------- */
export async function saveSettings(settings) {
  await initDB();
  const merged = { ...DEFAULT_SETTINGS, ...settings, id: 'app_settings', updatedAt: Date.now() };
  const store = getStore('settings', 'readwrite');
  await requestToPromise(store.put(merged));
  return merged;
}

export async function getSettings() {
  await initDB();
  const store = getStore('settings', 'readonly');
  return requestToPromise(store.get('app_settings'));
}

/* ---------- Reset & Storage Estimate ---------- */
export async function resetDatabase() {
  await initDB();
  const stores = ['tasks', 'notifications', 'reminderHistory', 'activity', 'settings'];
  for (const name of stores) {
    const store = getStore(name, 'readwrite');
    await requestToPromise(store.clear());
  }
  await saveSettings(DEFAULT_SETTINGS);
  return true;
}

export async function getStorageInfo() {
  const info = { supported: false, usageBytes: 0, quotaBytes: 0 };
  if (navigator.storage && typeof navigator.storage.estimate === 'function') {
    try {
      const est = await navigator.storage.estimate();
      info.supported = true;
      info.usageBytes = est.usage || 0;
      info.quotaBytes = est.quota || 0;
    } catch {
      // Ignore estimate errors
    }
  }
  return info;
}
