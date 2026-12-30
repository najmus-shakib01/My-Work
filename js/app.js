/* =========================================================
   My Work — Main Application Entrypoint
   ========================================================= */

import * as db from './database.js';
import { themeManager } from './theme-manager.js';
import { taskManager } from './task-manager.js';
import { notificationManager } from './notification-manager.js';
import { reminderEngine } from './reminder-engine.js';
import { pwaManager } from './pwa-manager.js';
import { router } from './router.js';

import { renderSidebar } from '../components/sidebar.js';
import { renderNavbar } from '../components/navbar.js';
import { renderBottomNav } from '../components/bottom-nav.js';
import { renderDashboardSkeleton } from '../components/skeleton.js';
import { renderTaskFormPage } from '../components/task-form.js';
import { showToast } from '../components/toast.js';

import { renderDashboardPage } from '../pages/dashboard.js';
import { renderTasksListPage } from '../pages/tasks.js';
import { renderPendingPage } from '../pages/pending.js';
import { renderRunningPage } from '../pages/running.js';
import { renderCompletedPage } from '../pages/completed.js';
import { renderOverduePage } from '../pages/overdue.js';
import { renderTaskDetailsPage } from '../pages/task-details.js';
import { renderNotificationsPage } from '../pages/notifications.js';
import { renderSettingsPage } from '../pages/settings.js';
import { renderNotFoundPage } from '../pages/not-found.js';

let currentNav = 'dashboard';
let currentTitle = 'ড্যাশবোর্ড';
let currentUserName = 'ব্যবহারকারী';
let isReady = false;

const mainEl = () => document.getElementById('main-content');

function refreshShell() {
  const stats = taskManager.getStats();
  renderSidebar(currentNav, stats);
  renderNavbar(currentTitle, currentUserName);
  renderBottomNav(currentNav);
  document.title = `${currentTitle} | My Work`;
}

function registerRoutes() {
  router.setChangeListener((_path, meta) => {
    currentNav = meta?.nav || '';
    currentTitle = meta?.title || 'My Work';
    refreshShell();
  });

  router.register('/', { title: 'ড্যাশবোর্ড', nav: 'dashboard' }, () => {
    renderDashboardPage(mainEl());
  });

  router.register('/tasks', { title: 'সকল কাজ', nav: 'tasks' }, () => {
    renderTasksListPage(mainEl());
  });

  router.register('/tasks/add', { title: 'নতুন কাজ যোগ করুন', nav: 'add' }, () => {
    renderTaskFormPage(mainEl(), null);
  });

  router.register('/tasks/:id/edit', { title: 'কাজ সম্পাদনা', nav: 'tasks' }, (params) => {
    const existing = taskManager.getById(params.id);
    if (!existing) {
      renderNotFoundPage(mainEl());
      return;
    }
    renderTaskFormPage(mainEl(), existing);
  });

  router.register('/tasks/:id', { title: 'কাজের বিস্তারিত', nav: 'tasks' }, (params) => {
    renderTaskDetailsPage(mainEl(), params.id);
  });

  router.register('/pending', { title: 'বাকি আছে', nav: 'pending' }, () => {
    renderPendingPage(mainEl());
  });

  router.register('/running', { title: 'চলমান', nav: 'running' }, () => {
    renderRunningPage(mainEl());
  });

  router.register('/completed', { title: 'সম্পন্ন', nav: 'completed' }, () => {
    renderCompletedPage(mainEl());
  });

  router.register('/overdue', { title: 'মেয়াদোত্তীর্ণ', nav: 'overdue' }, () => {
    renderOverduePage(mainEl());
  });

  router.register('/notifications', { title: 'নোটিফিকেশন', nav: '' }, () => {
    renderNotificationsPage(mainEl());
  });

  router.register('/settings', { title: 'সেটিংস', nav: 'settings' }, () => {
    renderSettingsPage(mainEl(), (updated) => {
      currentUserName = updated.userName || 'ব্যবহারকারী';
      refreshShell();
    });
  });

  router.setNotFound(() => {
    renderNotFoundPage(mainEl());
  });
}

async function bootstrap() {
  themeManager.init();
  pwaManager.init();

  // Initial shell + realistic skeleton while IndexedDB initializes
  refreshShell();
  const container = mainEl();
  if (container) container.innerHTML = renderDashboardSkeleton();

  try {
    await db.initDB();
    const settings = (await db.getSettings()) || db.DEFAULT_SETTINGS;
    currentUserName = settings.userName || 'ব্যবহারকারী';

    await taskManager.load();
    await notificationManager.load();

    // Run Level 1 local reminder checks
    await reminderEngine.runChecks();
  } catch (err) {
    showToast(err.message || 'ডেটা লোড করতে সমস্যা হয়েছে।', 'error', 4500);
  }

  // Subscribe to live state updates
  taskManager.subscribe(() => {
    if (!isReady) return;
    refreshShell();
    // Re-render current list/dashboard pages automatically when tasks change
    const path = router.getCurrentPath();
    if (
      path === '/' ||
      path === '/tasks' ||
      path === '/pending' ||
      path === '/running' ||
      path === '/completed' ||
      path === '/overdue' ||
      (/^\/tasks\/[^/]+$/.test(path) && path !== '/tasks/add')
    ) {
      router.resolve();
    }
  });

  notificationManager.subscribe(() => {
    if (!isReady) return;
    refreshShell();
    if (router.getCurrentPath() === '/notifications') {
      renderNotificationsPage(mainEl());
    }
  });

  pwaManager.subscribe(() => {
    if (isReady) refreshShell();
  });

  window.addEventListener('mw:themechange', () => {
    if (isReady) refreshShell();
  });

  // Re-check reminders when user returns to the app
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && isReady) {
      reminderEngine.runChecks();
    }
  });
  window.addEventListener('focus', () => {
    if (isReady) reminderEngine.runChecks();
  });

  // Register routes and start SPA router
  registerRoutes();
  isReady = true;
  router.start();
}

bootstrap();
