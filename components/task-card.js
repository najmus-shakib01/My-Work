/* =========================================================
   My Work — Reusable Task Card Component
   With three-dot menu & event delegation helper
   ========================================================= */

import { icon } from './icons.js';
import {
  escapeHtml,
  formatBnDate,
  formatBnTime,
  isTaskOverdue,
  PRIORITY_LABELS,
  STATUS_LABELS
} from '../js/utils.js';
import { taskManager } from '../js/task-manager.js';
import { router } from '../js/router.js';
import { confirmDialog } from './modal.js';
import { showToast } from './toast.js';

let globalMenuBound = false;

export function bindTaskCardEvents(container) {
  if (!container) return;

  if (!globalMenuBound) {
    globalMenuBound = true;
    document.addEventListener('click', (e) => {
      if (!e.target.closest('.menu-wrap')) {
        document.querySelectorAll('.menu-dropdown.open').forEach((m) => m.classList.remove('open'));
      }
    });
  }

  container.addEventListener('click', async (e) => {
    const toggleCheck = e.target.closest('[data-action="toggle-complete"]');
    if (toggleCheck) {
      const id = toggleCheck.getAttribute('data-task-id');
      const task = taskManager.getById(id);
      if (!task) return;
      const next = task.status === 'completed' ? 'pending' : 'completed';
      await taskManager.setStatus(id, next);
      showToast(
        next === 'completed' ? 'কাজটি সম্পন্ন হিসেবে চিহ্নিত হয়েছে!' : 'কাজটি পুনরায় চালু করা হয়েছে।',
        next === 'completed' ? 'success' : 'info'
      );
      return;
    }

    const viewEl = e.target.closest('[data-action="view-task"]');
    if (viewEl) {
      const id = viewEl.getAttribute('data-task-id');
      router.navigate(`/tasks/${id}`);
      return;
    }

    const menuTrigger = e.target.closest('[data-action="toggle-menu"]');
    if (menuTrigger) {
      e.stopPropagation();
      const dd = menuTrigger.nextElementSibling;
      const isOpen = dd?.classList.contains('open');
      document.querySelectorAll('.menu-dropdown.open').forEach((m) => m.classList.remove('open'));
      if (!isOpen) dd?.classList.add('open');
      return;
    }

    const statusBtn = e.target.closest('[data-action="set-status"]');
    if (statusBtn) {
      const id = statusBtn.getAttribute('data-task-id');
      const status = statusBtn.getAttribute('data-status');
      await taskManager.setStatus(id, status);
      showToast(`কাজের অবস্থা পরিবর্তন হয়েছে: ${STATUS_LABELS[status]}`, status === 'completed' ? 'success' : 'info');
      return;
    }

    const editBtn = e.target.closest('[data-action="edit-task"]');
    if (editBtn) {
      router.navigate(`/tasks/${editBtn.getAttribute('data-task-id')}/edit`);
      return;
    }

    const deleteBtn = e.target.closest('[data-action="delete-task"]');
    if (deleteBtn) {
      const id = deleteBtn.getAttribute('data-task-id');
      const task = taskManager.getById(id);
      if (!task) return;
      const ok = await confirmDialog({
        title: 'কাজটি মুছে ফেলবেন?',
        message: `আপনি কি নিশ্চিত যে "${task.title}" কাজটি স্থায়ীভাবে মুছে ফেলতে চান?`,
        confirmText: 'হ্যাঁ, মুছে ফেলুন',
        danger: true
      });
      if (ok) {
        await taskManager.remove(id);
        showToast('কাজটি সফলভাবে মুছে ফেলা হয়েছে!', 'success');
      }
    }
  });
}

export function renderTaskCard(task) {
  const overdue = isTaskOverdue(task);
  const completed = task.status === 'completed';
  const statusClass = overdue ? 'is-overdue' : `is-${task.status}`;
  const statusBadgeClass = overdue ? 'badge-overdue' : `badge-${task.status}`;
  const statusLabel = overdue ? STATUS_LABELS.overdue : STATUS_LABELS[task.status];

  return `
    <article class="task-card ${statusClass} ${completed ? 'is-completed' : ''}" data-task-card="${escapeHtml(task.id)}">
      <button type="button" class="task-check ${completed ? 'checked' : ''}"
        data-action="toggle-complete" data-task-id="${escapeHtml(task.id)}"
        aria-label="${completed ? 'পুনরায় চালু করুন' : 'সম্পন্ন হিসেবে চিহ্নিত করুন'}">
        ${icon('check')}
      </button>

      <div class="task-body">
        <div class="task-title-row">
          <h3 class="task-title" data-action="view-task" data-task-id="${escapeHtml(task.id)}">
            ${escapeHtml(task.title)}
          </h3>
          <div class="menu-wrap">
            <button type="button" class="menu-trigger" data-action="toggle-menu" aria-label="আরও অপশন">
              ${icon('moreVertical')}
            </button>
            <div class="menu-dropdown">
              <button type="button" class="menu-item" data-action="view-task" data-task-id="${escapeHtml(task.id)}">
                ${icon('eye')} বিস্তারিত দেখুন
              </button>
              <button type="button" class="menu-item" data-action="edit-task" data-task-id="${escapeHtml(task.id)}">
                ${icon('edit')} সম্পাদনা করুন
              </button>
              <div class="menu-divider"></div>
              ${task.status !== 'pending' ? `
                <button type="button" class="menu-item" data-action="set-status" data-status="pending" data-task-id="${escapeHtml(task.id)}">
                  ${icon('clock')} বাকি রাখুন
                </button>` : ''}
              ${task.status !== 'running' ? `
                <button type="button" class="menu-item" data-action="set-status" data-status="running" data-task-id="${escapeHtml(task.id)}">
                  ${icon('play')} চলমান করুন
                </button>` : ''}
              ${task.status !== 'completed' ? `
                <button type="button" class="menu-item" data-action="set-status" data-status="completed" data-task-id="${escapeHtml(task.id)}">
                  ${icon('checkCircle')} সম্পন্ন করুন
                </button>` : `
                <button type="button" class="menu-item" data-action="set-status" data-status="pending" data-task-id="${escapeHtml(task.id)}">
                  ${icon('rotateCcw')} পুনরায় চালু করুন
                </button>`}
              <div class="menu-divider"></div>
              <button type="button" class="menu-item danger" data-action="delete-task" data-task-id="${escapeHtml(task.id)}">
                ${icon('trash')} মুছে ফেলুন
              </button>
            </div>
          </div>
        </div>

        ${task.description ? `<p class="task-desc">${escapeHtml(task.description)}</p>` : ''}

        <div class="task-meta">
          <span class="badge ${statusBadgeClass}">${statusLabel}</span>
          <span class="badge badge-${escapeHtml(task.priority)}">${PRIORITY_LABELS[task.priority] || 'মাঝারি'}</span>
          ${task.category ? `<span class="badge badge-neutral">${escapeHtml(task.category)}</span>` : ''}
          ${task.dueDate ? `
            <span class="task-meta-item ${overdue ? 'overdue' : ''}">
              ${icon('calendar')}
              ${formatBnDate(task.dueDate)}${task.dueTime ? ` • ${formatBnTime(task.dueTime)}` : ''}
            </span>
          ` : ''}
          ${task.assignedBy ? `
            <span class="task-meta-item">
              ${icon('user')}
              ${escapeHtml(task.assignedBy)}
            </span>
          ` : ''}
        </div>
      </div>
    </article>
  `;
}

export function renderEmptyTasks({
  title = 'কোনো কাজ পাওয়া যায়নি',
  text = 'নতুন একটি কাজ যোগ করে আপনার তালিকা শুরু করুন।',
  showAdd = true
} = {}) {
  return `
    <div class="empty-state">
      <div class="empty-icon">${icon('checkCircle')}</div>
      <h3 class="empty-title">${escapeHtml(title)}</h3>
      <p class="empty-text">${escapeHtml(text)}</p>
      ${showAdd ? `
        <a href="/tasks/add" data-link class="btn btn-primary">
          ${icon('plus')} নতুন কাজ যোগ করুন
        </a>
      ` : ''}
    </div>
  `;
}
