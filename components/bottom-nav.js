/* =========================================================
   My Work — Mobile Bottom Navigation Component
   ========================================================= */

import { icon } from './icons.js';

export function renderBottomNav(currentNav) {
  const root = document.getElementById('bottom-nav-root');
  if (!root) return;

  root.innerHTML = `
    <a href="/" data-link class="bottom-nav-item ${currentNav === 'dashboard' ? 'active' : ''}">
      ${icon('home')}
      <span>হোম</span>
    </a>
    <a href="/tasks" data-link class="bottom-nav-item ${['tasks', 'pending', 'running', 'overdue'].includes(currentNav) ? 'active' : ''}">
      ${icon('list')}
      <span>কাজ</span>
    </a>
    <a href="/tasks/add" data-link class="bottom-nav-item" aria-label="নতুন কাজ যোগ করুন">
      <span class="bottom-nav-add">${icon('plus')}</span>
    </a>
    <a href="/completed" data-link class="bottom-nav-item ${currentNav === 'completed' ? 'active' : ''}">
      ${icon('checkCircle')}
      <span>সম্পন্ন</span>
    </a>
    <a href="/settings" data-link class="bottom-nav-item ${currentNav === 'settings' ? 'active' : ''}">
      ${icon('settings')}
      <span>সেটিংস</span>
    </a>
  `;
}
