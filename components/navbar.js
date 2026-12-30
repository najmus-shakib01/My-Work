/* =========================================================
   My Work — Top Navigation Bar Component
   ========================================================= */

import { icon } from './icons.js';
import { formatBnDate, toBnDigits, escapeHtml } from '../js/utils.js';
import { themeManager } from '../js/theme-manager.js';
import { notificationManager } from '../js/notification-manager.js';
import { renderNotificationDropdown } from './notification-panel.js';
import { router } from '../js/router.js';

let notifOpen = false;
let outsideBound = false;

export function closeNotifPanel() {
  notifOpen = false;
  document.getElementById('mw-notif-dropdown')?.classList.remove('open');
}

export function renderNavbar(pageTitle, userName = 'ব্যবহারকারী') {
  const root = document.getElementById('topbar-root');
  if (!root) return;

  const unread = notificationManager.getUnreadCount();
  const isDark = themeManager.getResolved() === 'dark';
  const todayText = formatBnDate(new Date(), true);
  const avatarChar = (userName || 'ম').trim().charAt(0).toUpperCase() || 'ম';

  root.innerHTML = `
    <div class="topbar-left">
      <a href="/" data-link class="topbar-mobile-logo" aria-label="My Work">
        <img src="/assets/icons/logo.svg" alt="My Work" width="34" height="34" />
      </a>
      <div class="topbar-title-wrap">
        <h1 class="topbar-title">${escapeHtml(pageTitle)}</h1>
        <div class="topbar-date">${todayText}</div>
      </div>
    </div>

    <div class="topbar-actions">
      <div class="notif-panel-wrap">
        <button type="button" class="icon-btn" id="mw-notif-bell" aria-label="নোটিফিকেশন" aria-expanded="${notifOpen}">
          ${icon('bell')}
          ${unread > 0 ? `<span class="notif-dot">${unread > 9 ? '৯+' : toBnDigits(unread)}</span>` : ''}
        </button>
        <div id="mw-notif-dropdown" class="notif-dropdown ${notifOpen ? 'open' : ''}">
          ${renderNotificationDropdown()}
        </div>
      </div>

      <button type="button" class="icon-btn" id="mw-theme-toggle" aria-label="থিম পরিবর্তন করুন" title="থিম পরিবর্তন">
        ${icon(isDark ? 'sun' : 'moon')}
      </button>

      <button type="button" class="avatar-btn" id="mw-avatar-btn" aria-label="প্রোফাইল ও সেটিংস" title="${escapeHtml(userName)}">
        ${escapeHtml(avatarChar)}
      </button>
    </div>
  `;

  document.getElementById('mw-notif-bell')?.addEventListener('click', (e) => {
    e.stopPropagation();
    notifOpen = !notifOpen;
    const dd = document.getElementById('mw-notif-dropdown');
    if (dd) {
      dd.innerHTML = renderNotificationDropdown();
      dd.classList.toggle('open', notifOpen);
      bindDropdownActions();
    }
  });

  document.getElementById('mw-theme-toggle')?.addEventListener('click', () => {
    themeManager.toggleQuick();
  });

  document.getElementById('mw-avatar-btn')?.addEventListener('click', () => {
    router.navigate('/settings');
  });

  bindDropdownActions();

  if (!outsideBound) {
    outsideBound = true;
    document.addEventListener('click', (e) => {
      if (!notifOpen) return;
      if (!e.target.closest('.notif-panel-wrap')) {
        closeNotifPanel();
      }
    });
  }
}

function bindDropdownActions() {
  document.getElementById('mw-dd-mark-all')?.addEventListener('click', async () => {
    await notificationManager.markAllAsRead();
  });

  document.getElementById('mw-dd-view-all')?.addEventListener('click', () => {
    closeNotifPanel();
    router.navigate('/notifications');
  });

  document.querySelectorAll('[data-dd-notif-id]').forEach((el) => {
    el.addEventListener('click', async () => {
      const id = el.getAttribute('data-dd-notif-id');
      const taskId = el.getAttribute('data-dd-task-id');
      await notificationManager.markAsRead(id);
      closeNotifPanel();
      if (taskId) {
        router.navigate(`/tasks/${taskId}`);
      } else {
        router.navigate('/notifications');
      }
    });
  });
}
