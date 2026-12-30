/* =========================================================
   My Work — Notification Dropdown Panel Content
   ========================================================= */

import { icon } from './icons.js';
import { notificationManager } from '../js/notification-manager.js';
import { escapeHtml, formatRelativeTime } from '../js/utils.js';

const TYPE_ICON = {
  inactivity: 'sparkles',
  reminder: 'clock',
  deadline: 'calendar',
  overdue: 'alertTriangle',
  completed: 'checkCircle',
  general: 'bell'
};

export function renderNotificationDropdown() {
  const all = notificationManager.getAll();
  const recent = all.slice(0, 6);
  const unread = notificationManager.getUnreadCount();

  return `
    <div class="notif-dropdown-header">
      <strong style="font-size:0.96rem;">নোটিফিকেশন</strong>
      ${unread > 0 ? `
        <button type="button" class="section-link" id="mw-dd-mark-all" style="font-size:0.8rem;">
          সব পড়া হয়েছে
        </button>
      ` : ''}
    </div>

    <div class="notif-dropdown-list">
      ${recent.length === 0 ? `
        <div style="text-align:center;padding:24px 12px;color:var(--text-secondary);font-size:0.88rem;">
          কোনো নতুন নোটিফিকেশন নেই।
        </div>
      ` : recent.map((n) => `
        <button type="button" class="notif-item ${n.read ? '' : 'unread'}" style="text-align:left;width:100%;"
          data-dd-notif-id="${escapeHtml(n.id)}" data-dd-task-id="${escapeHtml(n.taskId || '')}">
          <span class="notif-icon ${escapeHtml(n.type)}">${icon(TYPE_ICON[n.type] || 'bell')}</span>
          <div class="notif-body">
            <div class="notif-title">${escapeHtml(n.title)}</div>
            <div class="notif-message">${escapeHtml(n.message)}</div>
            <div class="notif-time">${formatRelativeTime(n.createdAt)}</div>
          </div>
        </button>
      `).join('')}
    </div>

    <div class="notif-dropdown-footer">
      <button type="button" class="section-link" id="mw-dd-view-all">
        সকল নোটিফিকেশন দেখুন ${icon('chevronRight')}
      </button>
    </div>
  `;
}
