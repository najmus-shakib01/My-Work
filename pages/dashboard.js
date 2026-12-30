/* =========================================================
   My Work — Dashboard Page
   ========================================================= */

import { icon } from '../components/icons.js';
import { bindTaskCardEvents, renderEmptyTasks, renderTaskCard } from '../components/task-card.js';
import { taskManager } from '../js/task-manager.js';
import { reminderEngine } from '../js/reminder-engine.js';
import { router } from '../js/router.js';
import {
  escapeHtml,
  formatBnDate,
  formatBnTime,
  getGreetingBn,
  getTaskDueDateTime,
  isTaskDueToday,
  isTaskOverdue,
  toBnDigits
} from '../js/utils.js';

export function renderDashboardPage(container) {
  const greeting = getGreetingBn();
  const stats = taskManager.getStats();
  const allTasks = taskManager.getAll();
  const inactivityBanner = reminderEngine.getInactivityBanner();

  const todayTasks = allTasks.filter((t) => isTaskDueToday(t) && t.status !== 'completed').slice(0, 5);
  const recentTasks = [...allTasks].sort((a, b) => (b.updatedAt || b.createdAt) - (a.updatedAt || a.createdAt)).slice(0, 5);
  const upcomingReminders = allTasks
    .filter((t) => t.status !== 'completed' && t.dueDate && !isTaskOverdue(t))
    .sort((a, b) => (getTaskDueDateTime(a)?.getTime() ?? 0) - (getTaskDueDateTime(b)?.getTime() ?? 0))
    .slice(0, 4);

  container.innerHTML = `
    <div class="page-enter">
      ${inactivityBanner ? `
        <div class="info-banner warning" id="mw-inactivity-banner">
          <span class="info-banner-icon">${icon('sparkles')}</span>
          <div class="info-banner-body">
            <p class="info-banner-title">${escapeHtml(inactivityBanner.title)}</p>
            <p class="info-banner-text">${escapeHtml(inactivityBanner.message)}</p>
          </div>
          <button type="button" class="icon-btn" id="mw-dismiss-inactivity" aria-label="বন্ধ করুন" style="width:32px;height:32px;">
            ${icon('x')}
          </button>
        </div>
      ` : ''}

      <section class="hero-banner">
        <div class="hero-banner-content">
          <h2 class="hero-greeting">${greeting.title}</h2>
          <p class="hero-subtitle">${greeting.subtitle}</p>
        </div>
        <div class="hero-actions">
          <a href="/tasks/add" data-link class="btn btn-white">
            ${icon('plus')} নতুন কাজ যোগ করুন
          </a>
          <a href="/tasks" data-link class="btn" style="background:rgba(255,255,255,0.18);color:#fff;border:1px solid rgba(255,255,255,0.28);">
            ${icon('list')} সকল কাজ
          </a>
        </div>
      </section>

      <section class="stats-grid" aria-label="কাজের পরিসংখ্যান">
        <div class="stat-card" data-nav="/tasks" role="button" tabindex="0">
          <div class="stat-top">
            <span class="stat-icon total">${icon('list')}</span>
            <span class="text-xs text-muted">মোট</span>
          </div>
          <div class="stat-value">${toBnDigits(stats.total)}</div>
          <div class="stat-label">মোট কাজ</div>
        </div>

        <div class="stat-card" data-nav="/completed" role="button" tabindex="0">
          <div class="stat-top">
            <span class="stat-icon completed">${icon('checkCircle')}</span>
            <span class="text-xs text-muted">${toBnDigits(stats.completionRate)}%</span>
          </div>
          <div class="stat-value">${toBnDigits(stats.completed)}</div>
          <div class="stat-label">সম্পন্ন কাজ</div>
        </div>

        <div class="stat-card" data-nav="/pending" role="button" tabindex="0">
          <div class="stat-top">
            <span class="stat-icon pending">${icon('clock')}</span>
            <span class="text-xs text-muted">চলমান: ${toBnDigits(stats.running)}</span>
          </div>
          <div class="stat-value">${toBnDigits(stats.pending)}</div>
          <div class="stat-label">বাকি কাজ</div>
        </div>

        <div class="stat-card" data-nav="/overdue" role="button" tabindex="0">
          <div class="stat-top">
            <span class="stat-icon overdue">${icon('alertTriangle')}</span>
            <span class="text-xs text-muted">জরুরি</span>
          </div>
          <div class="stat-value">${toBnDigits(stats.overdue)}</div>
          <div class="stat-label">মেয়াদোত্তীর্ণ</div>
        </div>
      </section>

      <div class="dashboard-grid">
        <div class="dashboard-stack">
          <section class="card">
            <div class="section-header">
              <h3 class="section-title">${icon('calendar')} আজকের কাজ</h3>
              <a href="/tasks" data-link class="section-link">সব দেখুন ${icon('chevronRight')}</a>
            </div>
            ${todayTasks.length > 0 ? `
              <div class="task-list" id="dash-today-list">
                ${todayTasks.map(renderTaskCard).join('')}
              </div>
            ` : renderEmptyTasks({
              title: 'আজকের জন্য কোনো বাকি কাজ নেই!',
              text: 'আপনার আজকের সব কাজ শেষ, অথবা নতুন একটি কাজ যোগ করুন।',
              showAdd: true
            })}
          </section>

          <section class="card">
            <div class="section-header">
              <h3 class="section-title">${icon('clock')} সাম্প্রতিক কাজ</h3>
              <a href="/tasks" data-link class="section-link">সব দেখুন ${icon('chevronRight')}</a>
            </div>
            ${recentTasks.length > 0 ? `
              <div class="task-list" id="dash-recent-list">
                ${recentTasks.map(renderTaskCard).join('')}
              </div>
            ` : renderEmptyTasks({
              title: 'এখনো কোনো কাজ যোগ করা হয়নি',
              text: 'My Work-এ আপনার প্রথম কাজটি যোগ করুন এবং কোনো দায়িত্ব আর ভুলবেন না।',
              showAdd: true
            })}
          </section>
        </div>

        <div class="dashboard-stack">
          <section class="card">
            <div class="section-header">
              <h3 class="section-title">${icon('trendingUp')} কর্মদক্ষতার সারসংক্ষেপ</h3>
            </div>
            <div class="flex items-center justify-between mb-2">
              <span class="text-sm text-muted">মোট কাজের অগ্রগতি</span>
              <strong style="color:var(--primary);">${toBnDigits(stats.completionRate)}%</strong>
            </div>
            <div class="progress-track mb-4">
              <div class="progress-fill ${stats.completionRate >= 70 ? 'green' : ''}" style="width:${stats.completionRate}%"></div>
            </div>

            <div class="detail-grid" style="grid-template-columns:repeat(2,1fr);gap:10px;">
              <div class="detail-item">
                <div class="detail-label">সম্পন্ন হয়েছে</div>
                <div class="detail-value" style="color:var(--completed);">${toBnDigits(stats.completed)}টি</div>
              </div>
              <div class="detail-item">
                <div class="detail-label">চলমান ও বাকি</div>
                <div class="detail-value" style="color:var(--pending);">${toBnDigits(stats.active)}টি</div>
              </div>
            </div>

            <p class="text-sm text-muted mt-3" style="margin-bottom:0;">
              ${stats.total === 0
                ? 'আজই প্রথম কাজ যোগ করে আপনার লক্ষ্যমাত্রা শুরু করুন।'
                : stats.overdue > 0
                  ? `সতর্কতা: আপনার ${toBnDigits(stats.overdue)}টি কাজের সময়সীমা পেরিয়ে গেছে।`
                  : stats.completionRate === 100
                    ? 'দারুণ! আপনি আপনার সবগুলো কাজ সফলভাবে সম্পন্ন করেছেন।'
                    : `আজকের ${toBnDigits(stats.todayTotal)}টি কাজের মধ্যে ${toBnDigits(stats.todayCompleted)}টি সম্পন্ন হয়েছে।`}
            </p>
          </section>

          <section class="card">
            <div class="section-header">
              <h3 class="section-title">${icon('bell')} আসন্ন রিমাইন্ডার</h3>
              <a href="/notifications" data-link class="section-link">সব দেখুন ${icon('chevronRight')}</a>
            </div>
            ${upcomingReminders.length > 0 ? `
              <div style="display:flex;flex-direction:column;gap:10px;">
                ${upcomingReminders.map((t) => `
                  <a href="/tasks/${escapeHtml(t.id)}" data-link class="detail-item" style="display:flex;align-items:center;justify-content:space-between;gap:10px;">
                    <div style="min-width:0;">
                      <div style="font-weight:600;font-size:0.92rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(t.title)}</div>
                      <div class="text-xs text-muted">${formatBnDate(t.dueDate)}${t.dueTime ? ` • ${formatBnTime(t.dueTime)}` : ''}</div>
                    </div>
                    <span class="badge badge-${escapeHtml(t.priority)}">${t.priority === 'urgent' ? 'জরুরি' : t.priority === 'high' ? 'উচ্চ' : t.priority === 'medium' ? 'মাঝারি' : 'কম'}</span>
                  </a>
                `).join('')}
              </div>
            ` : `
              <div class="text-sm text-muted" style="text-align:center;padding:18px 8px;">
                আপাতত কোনো আসন্ন সময়সীমাযুক্ত কাজ নেই।
              </div>
            `}
          </section>
        </div>
      </div>
    </div>
  `;

  document.getElementById('mw-dismiss-inactivity')?.addEventListener('click', () => {
    reminderEngine.dismissInactivityBanner();
    document.getElementById('mw-inactivity-banner')?.remove();
  });

  container.querySelectorAll('.stat-card[data-nav]').forEach((card) => {
    const go = () => router.navigate(card.getAttribute('data-nav'));
    card.addEventListener('click', go);
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        go();
      }
    });
  });

  bindTaskCardEvents(document.getElementById('dash-today-list'));
  bindTaskCardEvents(document.getElementById('dash-recent-list'));
}
