/* =========================================================
   My Work — Task Details Page
   ========================================================= */

import { icon } from '../components/icons.js';
import { confirmDialog } from '../components/modal.js';
import { showToast } from '../components/toast.js';
import { taskManager } from '../js/task-manager.js';
import { router } from '../js/router.js';
import {
  escapeHtml,
  formatBnDate,
  formatBnTime,
  formatRelativeTime,
  getReminderLabel,
  isTaskOverdue,
  PRIORITY_LABELS,
  STATUS_LABELS,
  toBnDigits
} from '../js/utils.js';

export function renderTaskDetailsPage(container, taskId) {
  const task = taskManager.getById(taskId);

  if (!task) {
    container.innerHTML = `
      <div class="card empty-state page-enter">
        <div class="empty-icon">${icon('alertCircle')}</div>
        <h3 class="empty-title">কাজটি খুঁজে পাওয়া যায়নি</h3>
        <p class="empty-text">সম্ভবত কাজটি মুছে ফেলা হয়েছে বা লিংকটি সঠিক নয়।</p>
        <a href="/tasks" data-link class="btn btn-primary">${icon('arrowLeft')} সকল কাজে ফিরে যান</a>
      </div>
    `;
    return;
  }

  const overdue = isTaskOverdue(task);
  const statusBadgeClass = overdue ? 'badge-overdue' : `badge-${task.status}`;
  const statusText = overdue ? STATUS_LABELS.overdue : STATUS_LABELS[task.status];

  container.innerHTML = `
    <div class="page-enter">
      <div class="page-header">
        <button type="button" class="btn btn-secondary btn-sm" id="mw-det-back">
          ${icon('arrowLeft')} ফিরে যান
        </button>
        <div class="flex gap-2">
          <a href="/tasks/${escapeHtml(task.id)}/edit" data-link class="btn btn-secondary btn-sm">
            ${icon('edit')} সম্পাদনা
          </a>
          <button type="button" class="btn btn-danger-soft btn-sm" id="mw-det-delete">
            ${icon('trash')} মুছে ফেলুন
          </button>
        </div>
      </div>

      <article class="card mb-4">
        <div class="flex flex-wrap gap-2 mb-3">
          <span class="badge ${statusBadgeClass}">${statusText}</span>
          <span class="badge badge-${escapeHtml(task.priority)}">গুরুত্ব: ${PRIORITY_LABELS[task.priority] || 'মাঝারি'}</span>
          ${task.category ? `<span class="badge badge-neutral">${escapeHtml(task.category)}</span>` : ''}
        </div>

        <h2 style="margin:0 0 10px;font-size:1.45rem;line-height:1.3;${task.status === 'completed' ? 'text-decoration:line-through;color:var(--text-secondary);' : ''}">
          ${escapeHtml(task.title)}
        </h2>

        ${task.description ? `
          <p style="margin:0 0 18px;color:var(--text-secondary);white-space:pre-line;line-height:1.65;">
            ${escapeHtml(task.description)}
          </p>
        ` : ''}

        <div class="chip-group mb-4" aria-label="অবস্থা পরিবর্তন করুন">
          <button type="button" class="chip ${task.status === 'pending' ? 'active' : ''}" data-det-status="pending">
            বাকি আছে
          </button>
          <button type="button" class="chip ${task.status === 'running' ? 'active' : ''}" data-det-status="running">
            চলমান
          </button>
          <button type="button" class="chip ${task.status === 'completed' ? 'active' : ''}" data-det-status="completed">
            সম্পন্ন
          </button>
        </div>

        <div class="detail-grid">
          <div class="detail-item">
            <div class="detail-label">যিনি দায়িত্ব দিয়েছেন</div>
            <div class="detail-value">${escapeHtml(task.assignedBy || 'উল্লেখ নেই')}</div>
          </div>
          <div class="detail-item">
            <div class="detail-label">রিমাইন্ডার</div>
            <div class="detail-value">${getReminderLabel(task.reminder)}</div>
          </div>
          <div class="detail-item">
            <div class="detail-label">শুরুর তারিখ</div>
            <div class="detail-value">${task.startDate ? formatBnDate(task.startDate) : formatBnDate(task.createdAt)}</div>
          </div>
          ${task.dueDate ? `
            <div class="detail-item">
              <div class="detail-label">শেষ তারিখ ও সময়</div>
              <div class="detail-value" style="${overdue ? 'color:var(--overdue);' : ''}">
                ${formatBnDate(task.dueDate)}${task.dueTime ? ` • ${formatBnTime(task.dueTime)}` : ''}
              </div>
            </div>
          ` : ''}
          <div class="detail-item">
            <div class="detail-label">তৈরি হয়েছে</div>
            <div class="detail-value">${formatBnDate(task.createdAt)} (${formatRelativeTime(task.createdAt)})</div>
          </div>
          <div class="detail-item">
            <div class="detail-label">পাঠানো রিমাইন্ডার সংখ্যা</div>
            <div class="detail-value">${toBnDigits(task.reminderCount || 0)} বার</div>
          </div>
          ${task.completedAt ? `
            <div class="detail-item">
              <div class="detail-label">সম্পন্ন হয়েছে</div>
              <div class="detail-value" style="color:var(--completed);">${formatBnDate(task.completedAt)} (${formatRelativeTime(task.completedAt)})</div>
            </div>
          ` : ''}
        </div>

        ${task.notes ? `
          <div class="detail-item mt-3">
            <div class="detail-label">অতিরিক্ত নোট</div>
            <div class="detail-value" style="font-weight:500;white-space:pre-line;">${escapeHtml(task.notes)}</div>
          </div>
        ` : ''}
      </article>
    </div>
  `;

  document.getElementById('mw-det-back')?.addEventListener('click', () => {
    if (window.history.length > 1) window.history.back();
    else router.navigate('/tasks');
  });

  document.querySelectorAll('[data-det-status]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const next = btn.getAttribute('data-det-status');
      if (next === task.status) return;
      await taskManager.setStatus(task.id, next);
      showToast(`কাজের অবস্থা পরিবর্তন হয়েছে: ${STATUS_LABELS[next]}`, next === 'completed' ? 'success' : 'info');
    });
  });

  document.getElementById('mw-det-delete')?.addEventListener('click', async () => {
    const ok = await confirmDialog({
      title: 'কাজটি মুছে ফেলবেন?',
      message: `আপনি কি নিশ্চিত যে "${task.title}" কাজটি স্থায়ীভাবে মুছে ফেলতে চান?`,
      confirmText: 'হ্যাঁ, মুছে ফেলুন',
      danger: true
    });
    if (ok) {
      await taskManager.remove(task.id);
      showToast('কাজটি সফলভাবে মুছে ফেলা হয়েছে!', 'success');
      router.navigate('/tasks');
    }
  });
}
