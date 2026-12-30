/* =========================================================
   My Work — Shared Task List Page (Search, Filter, Sort)
   ========================================================= */

import { icon } from '../components/icons.js';
import { bindTaskCardEvents, renderEmptyTasks, renderTaskCard } from '../components/task-card.js';
import { taskManager } from '../js/task-manager.js';
import { storage } from '../js/storage.js';
import { toBnDigits } from '../js/utils.js';

export function renderTasksListPage(container, options = {}) {
  const {
    title = 'সকল কাজ',
    subtitle = 'আপনার সবগুলো কাজ এক জায়গায় খুঁজুন, ফিল্টার করুন ও পরিচালনা করুন।',
    fixedStatus = null,
    showStatusChips = !fixedStatus,
    emptyTitle = 'কোনো কাজ পাওয়া যায়নি',
    emptyText = 'নতুন একটি কাজ যোগ করুন অথবা ফিল্টার পরিবর্তন করে দেখুন।'
  } = options;

  const savedFilters = storage.getSession(storage.KEYS.TEMP_FILTERS, {}) || {};
  const state = {
    search: savedFilters.search || '',
    status: fixedStatus || savedFilters.status || 'all',
    priority: savedFilters.priority || 'all',
    sort: savedFilters.sort || 'newest'
  };

  function getFiltered() {
    return taskManager.filterAndSort({
      search: state.search,
      status: fixedStatus || state.status,
      priority: state.priority,
      sort: state.sort
    });
  }

  function renderListArea() {
    const listWrap = document.getElementById('mw-task-list-area');
    const countEl = document.getElementById('mw-task-count');
    if (!listWrap) return;

    const tasks = getFiltered();
    if (countEl) countEl.textContent = `${toBnDigits(tasks.length)}টি কাজ`;

    if (tasks.length === 0) {
      listWrap.innerHTML = renderEmptyTasks({
        title: state.search ? 'অনুসন্ধানে কোনো কাজ পাওয়া যায়নি' : emptyTitle,
        text: state.search ? `"${state.search}" এর সাথে মিলে এমন কোনো কাজ নেই।` : emptyText,
        showAdd: !fixedStatus || fixedStatus === 'pending'
      });
    } else {
      listWrap.innerHTML = `<div class="task-list">${tasks.map(renderTaskCard).join('')}</div>`;
    }
  }

  container.innerHTML = `
    <div class="page-enter">
      <div class="page-header">
        <div>
          <h2>${title}</h2>
          <p>${subtitle}</p>
        </div>
        <div class="flex items-center gap-2">
          <span class="badge badge-neutral" id="mw-task-count"></span>
          <a href="/tasks/add" data-link class="btn btn-primary btn-sm">
            ${icon('plus')} নতুন কাজ
          </a>
        </div>
      </div>

      <div class="filter-bar">
        <div class="filter-bar-row">
          <div class="search-box">
            ${icon('search')}
            <input type="search" id="mw-search-input" placeholder="শিরোনাম, বিবরণ বা দায়িত্বদাতার নাম দিয়ে খুঁজুন..." value="${state.search.replace(/"/g, '&quot;')}" />
          </div>

          <div class="filter-selects mt-2" style="margin-top:0;">
            <select id="mw-priority-filter" class="form-control" style="min-width:130px;">
              <option value="all" ${state.priority === 'all' ? 'selected' : ''}>সকল গুরুত্ব</option>
              <option value="urgent" ${state.priority === 'urgent' ? 'selected' : ''}>জরুরি</option>
              <option value="high" ${state.priority === 'high' ? 'selected' : ''}>উচ্চ</option>
              <option value="medium" ${state.priority === 'medium' ? 'selected' : ''}>মাঝারি</option>
              <option value="low" ${state.priority === 'low' ? 'selected' : ''}>কম</option>
            </select>

            <select id="mw-sort-filter" class="form-control" style="min-width:145px;">
              <option value="newest" ${state.sort === 'newest' ? 'selected' : ''}>নতুন আগে</option>
              <option value="oldest" ${state.sort === 'oldest' ? 'selected' : ''}>পুরোনো আগে</option>
              <option value="deadline" ${state.sort === 'deadline' ? 'selected' : ''}>শেষ তারিখ অনুযায়ী</option>
              <option value="priority" ${state.sort === 'priority' ? 'selected' : ''}>গুরুত্ব অনুযায়ী</option>
            </select>
          </div>
        </div>

        ${showStatusChips ? `
          <div class="chip-group" id="mw-status-chips">
            ${[
              { val: 'all', label: 'সব' },
              { val: 'pending', label: 'বাকি আছে' },
              { val: 'running', label: 'চলমান' },
              { val: 'completed', label: 'সম্পন্ন' },
              { val: 'overdue', label: 'মেয়াদোত্তীর্ণ' }
            ].map((c) => `
              <button type="button" class="chip ${state.status === c.val ? 'active' : ''}" data-status-chip="${c.val}">
                ${c.label}
              </button>
            `).join('')}
          </div>
        ` : ''}
      </div>

      <div id="mw-task-list-area"></div>
    </div>
  `;

  const saveFilters = () => {
    storage.setSession(storage.KEYS.TEMP_FILTERS, {
      search: state.search,
      status: fixedStatus ? (savedFilters.status || 'all') : state.status,
      priority: state.priority,
      sort: state.sort
    });
  };

  document.getElementById('mw-search-input')?.addEventListener('input', (e) => {
    state.search = e.target.value;
    saveFilters();
    renderListArea();
  });

  document.getElementById('mw-priority-filter')?.addEventListener('change', (e) => {
    state.priority = e.target.value;
    saveFilters();
    renderListArea();
  });

  document.getElementById('mw-sort-filter')?.addEventListener('change', (e) => {
    state.sort = e.target.value;
    saveFilters();
    renderListArea();
  });

  document.getElementById('mw-status-chips')?.addEventListener('click', (e) => {
    const chip = e.target.closest('[data-status-chip]');
    if (!chip) return;
    state.status = chip.getAttribute('data-status-chip');
    document.querySelectorAll('[data-status-chip]').forEach((el) => {
      el.classList.toggle('active', el === chip);
    });
    saveFilters();
    renderListArea();
  });

  renderListArea();
  bindTaskCardEvents(document.getElementById('mw-task-list-area'));
}
