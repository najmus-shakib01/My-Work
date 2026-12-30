/* =========================================================
   My Work — Desktop Sidebar Component
   ========================================================= */

import { icon } from './icons.js';
import { toBnDigits } from '../js/utils.js';
import { pwaManager } from '../js/pwa-manager.js';
import { showToast } from './toast.js';

export function renderSidebar(currentNav, stats) {
  const root = document.getElementById('sidebar-root');
  if (!root) return;

  const pwa = pwaManager.getState();
  const items = [
    { href: '/', nav: 'dashboard', label: 'ড্যাশবোর্ড', icon: 'dashboard' },
    { href: '/tasks/add', nav: 'add', label: 'নতুন কাজ যোগ করুন', icon: 'plusCircle' },
    { href: '/tasks', nav: 'tasks', label: 'সকল কাজ', icon: 'list', badge: stats.total },
    { href: '/pending', nav: 'pending', label: 'বাকি আছে', icon: 'clock', badge: stats.pending, badgeClass: 'warning' },
    { href: '/running', nav: 'running', label: 'চলমান', icon: 'play', badge: stats.running, badgeClass: 'primary' },
    { href: '/completed', nav: 'completed', label: 'সম্পন্ন', icon: 'checkCircle', badge: stats.completed },
    { href: '/overdue', nav: 'overdue', label: 'মেয়াদোত্তীর্ণ', icon: 'alertTriangle', badge: stats.overdue, badgeClass: stats.overdue > 0 ? 'danger' : '' },
    { href: '/settings', nav: 'settings', label: 'সেটিংস', icon: 'settings' }
  ];

  root.innerHTML = `
    <a href="/" data-link class="sidebar-brand" aria-label="My Work হোম">
      <img src="/assets/icons/logo.svg" alt="My Work লোগো" width="40" height="40" />
      <div class="sidebar-brand-text">
        <span class="sidebar-brand-name">My <span>Work</span></span>
        <span class="sidebar-brand-tagline">দায়িত্ব আর কখনো ভুলবেন না</span>
      </div>
    </a>

    <nav class="sidebar-nav">
      <div class="sidebar-section-label">প্রধান মেনু</div>
      ${items.slice(0, 2).map((item) => renderNavLink(item, currentNav)).join('')}

      <div class="sidebar-section-label">কাজের তালিকা</div>
      ${items.slice(2, 7).map((item) => renderNavLink(item, currentNav)).join('')}

      <div class="sidebar-section-label">আরও</div>
      ${items.slice(7).map((item) => renderNavLink(item, currentNav)).join('')}
    </nav>

    <div class="sidebar-footer">
      ${!pwa.installed && pwa.canInstall ? `
        <button type="button" class="sidebar-install-btn" id="sidebar-install-btn">
          ${icon('download')}
          <span>ইনস্টল করুন</span>
        </button>
      ` : `
        <div class="text-xs text-muted" style="text-align:center;padding:6px 4px;">
          ${pwa.online ? '● অনলাইন • ডেটা ব্রাউজারে সংরক্ষিত' : '○ অফলাইন মোড সক্রিয়'}
        </div>
      `}
    </div>
  `;

  document.getElementById('sidebar-install-btn')?.addEventListener('click', async () => {
    const res = await pwaManager.promptInstall();
    if (res.outcome === 'accepted') {
      showToast('My Work সফলভাবে ইনস্টল হয়েছে!', 'success');
    }
  });
}

function renderNavLink(item, currentNav) {
  const active = currentNav === item.nav ? 'active' : '';
  const showBadge = typeof item.badge === 'number' && item.badge > 0;
  return `
    <a href="${item.href}" data-link class="nav-item ${active}">
      ${icon(item.icon)}
      <span>${item.label}</span>
      ${showBadge ? `<span class="nav-badge ${item.badgeClass || ''}">${toBnDigits(item.badge)}</span>` : ''}
    </a>
  `;
}
