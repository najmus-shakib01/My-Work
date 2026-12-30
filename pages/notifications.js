/* =========================================================
   My Work — Notification Center Page
   ========================================================= */

import { icon } from '../components/icons.js';
import { confirmDialog } from '../components/modal.js';
import { showToast } from '../components/toast.js';
import { notificationManager } from '../js/notification-manager.js';
import { router } from '../js/router.js';
import { escapeHtml, formatRelativeTime, toBnDigits } from '../js/utils.js';

const TYPE_ICON = {
  inactivity: 'sparkles',
  reminder: 'clock',
  deadline: 'calendar',
  overdue: 'alertTriangle',
  completed: 'checkCircle',
  general: 'bell'
};

export function renderNotificationsPage(container) {
  const list = notificationManager.getAll();
  const unread = notificationManager.getUnreadCount();

  container.innerHTML = `
    <div class="page-enter">
      <div class="page-header">
        <div>
          <h2>নোটিফিকেশন কেন্দ্র</h2>
          <p>${unread > 0 ? `আপনার ${toBnDigits(unread)}টি অপঠিত নোটিফিকেশন রয়েছে।` : 'সবগুলো নোটিফিকেশন পড়া হয়েছে।'}</p>
        </div>
        ${list.length > 0 ? `
          <div class="flex flex-wrap gap-2">
            ${unread > 0 ? `
              <button type="button" class="btn btn-secondary btn-sm" id="mw-notif-mark-all">
                ${icon('checkCheck')} সব পড়া হয়েছে
              </button>
            ` : ''}
            <button type="button" class="btn btn-danger-soft btn-sm" id="mw-notif-clear-all">
              ${icon('trash')} সব মুছুন
            </button>
          </div>
        ` : ''}
      </div>

      ${list.length === 0 ? `
        <div class="card empty-state">
          <div class="empty-icon">${icon('bell')}</div>
          <h3 class="empty-title">কোনো নোটিফিকেশন নেই</h3>
          <p class="empty-text">কাজের রিমাইন্ডার, সময়সীমা ও দৈনন্দিন সতর্কতা এখানে দেখানো হবে।</p>
        </div>
      ` : `
        <div class="task-list" id="mw-notif-list">
          ${list.map((n) => `
            <div class="notif-item ${n.read ? '' : 'unread'}" data-notif-row="${escapeHtml(n.id)}">
              <span class="notif-icon ${escapeHtml(n.type)}">${icon(TYPE_ICON[n.type] || 'bell')}</span>
              <div class="notif-body" style="cursor:pointer;" data-notif-open="${escapeHtml(n.id)}" data-task-id="${escapeHtml(n.taskId || '')}">
                <div class="notif-title">${escapeHtml(n.title)}</div>
                <div class="notif-message">${escapeHtml(n.message)}</div>
                <div class="notif-time">${formatRelativeTime(n.createdAt)}</div>
              </div>
              <button type="button" class="icon-btn" data-notif-delete="${escapeHtml(n.id)}" aria-label="নোটিফিকেশন মুছুন" style="width:34px;height:34px;">
                ${icon('trash')}
              </button>
            </div>
          `).join('')}
        </div>
      `}
    </div>
  `;

  document.getElementById('mw-notif-mark-all')?.addEventListener('click', async () => {
    await notificationManager.markAllAsRead();
    showToast('সব নোটিফিকেশন পড়া হয়েছে হিসেবে চিহ্নিত করা হয়েছে।', 'success');
  });

  document.getElementById('mw-notif-clear-all')?.addEventListener('click', async () => {
    const ok = await confirmDialog({
      title: 'সব নোটিফিকেশন মুছে ফেলবেন?',
      message: 'এই তালিকা থেকে সকল নোটিফিকেশন স্থায়ীভাবে মুছে যাবে। আপনার কাজগুলো অক্ষত থাকবে।',
      confirmText: 'হ্যাঁ, সব মুছুন',
      danger: true
    });
    if (ok) {
      await notificationManager.clearAll();
      showToast('সব নোটিফিকেশন মুছে ফেলা হয়েছে।', 'success');
    }
  });

  container.querySelectorAll('[data-notif-open]').forEach((el) => {
    el.addEventListener('click', async () => {
      const id = el.getAttribute('data-notif-open');
      const taskId = el.getAttribute('data-task-id');
      await notificationManager.markAsRead(id);
      if (taskId) router.navigate(`/tasks/${taskId}`);
    });
  });

  container.querySelectorAll('[data-notif-delete]').forEach((btn) => {
    btn.addEventListener('click', async (e) => {
      e.stopPropagation();
      const id = btn.getAttribute('data-notif-delete');
      await notificationManager.remove(id);
      showToast('নোটিফিকেশন মুছে ফেলা হয়েছে।', 'info');
    });
  });
}
