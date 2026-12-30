/* =========================================================
   My Work — Settings Page
   ========================================================= */

import { icon } from '../components/icons.js';
import { confirmDialog } from '../components/modal.js';
import { showToast } from '../components/toast.js';
import * as db from '../js/database.js';
import { storage } from '../js/storage.js';
import { themeManager } from '../js/theme-manager.js';
import { notificationManager } from '../js/notification-manager.js';
import { taskManager } from '../js/task-manager.js';
import { pwaManager } from '../js/pwa-manager.js';
import { escapeHtml, toBnDigits } from '../js/utils.js';

export async function renderSettingsPage(container, onSettingsUpdated) {
  const settings = (await db.getSettings()) || db.DEFAULT_SETTINGS;
  const themePref = themeManager.getPreference();
  const perm = notificationManager.getPermissionStatus();
  const pwa = pwaManager.getState();
  const storageInfo = await db.getStorageInfo();

  const permLabels = {
    granted: 'অনুমোদিত',
    denied: 'বাতিল করা হয়েছে',
    default: 'অনুমতি চাওয়া হয়নি',
    unsupported: 'এই ব্রাউজারে সমর্থিত নয়'
  };

  const usageMB = storageInfo.supported
    ? `${toBnDigits((storageInfo.usageBytes / (1024 * 1024)).toFixed(2))} MB`
    : 'অজানা';

  container.innerHTML = `
    <div class="page-enter">
      <div class="page-header">
        <div>
          <h2>সেটিংস</h2>
          <p>অ্যাপের থিম, রিমাইন্ডার, ডেটা ব্যাকআপ ও অন্যান্য পছন্দসমূহ নিয়ন্ত্রণ করুন।</p>
        </div>
        <button type="button" class="btn btn-secondary btn-sm" id="mw-refresh-app">
          ${icon('refresh')} অ্যাপ রিফ্রেশ করুন
        </button>
      </div>

      <div class="dashboard-stack">
        <!-- Appearance & Profile -->
        <section class="card">
          <div class="section-header">
            <h3 class="section-title">${icon('sun')} থিম ও প্রোফাইল</h3>
          </div>

          <div class="form-group mb-4">
            <label class="form-label" for="mw-user-name">আপনার নাম</label>
            <div class="flex gap-2">
              <input type="text" id="mw-user-name" class="form-control" value="${escapeHtml(settings.userName || 'ব্যবহারকারী')}" placeholder="আপনার নাম লিখুন" />
              <button type="button" class="btn btn-primary" id="mw-save-name">সংরক্ষণ</button>
            </div>
          </div>

          <div class="form-label mb-2">অ্যাপের থিম নির্বাচন করুন</div>
          <div class="theme-grid">
            <button type="button" class="theme-option ${themePref === 'light' ? 'active' : ''}" data-theme-opt="light">
              ${icon('sun')}<span>লাইট</span>
            </button>
            <button type="button" class="theme-option ${themePref === 'dark' ? 'active' : ''}" data-theme-opt="dark">
              ${icon('moon')}<span>ডার্ক</span>
            </button>
            <button type="button" class="theme-option ${themePref === 'system' ? 'active' : ''}" data-theme-opt="system">
              ${icon('monitor')}<span>সিস্টেম</span>
            </button>
          </div>
        </section>

        <!-- Notification Settings -->
        <section class="card">
          <div class="section-header">
            <h3 class="section-title">${icon('bell')} নোটিফিকেশন ও রিমাইন্ডার</h3>
            <span class="badge ${perm === 'granted' ? 'badge-completed' : 'badge-neutral'}">
              ব্রাউজার: ${permLabels[perm] || perm}
            </span>
          </div>

          <div class="setting-row">
            <div class="setting-info">
              <p class="setting-title">সকল রিমাইন্ডার চালু রাখুন</p>
              <p class="setting-desc">অ্যাপের ভেতরের রিমাইন্ডার ও নোটিফিকেশন সিস্টেম।</p>
            </div>
            <label class="switch">
              <input type="checkbox" id="set-notif-enabled" ${settings.notificationsEnabled ? 'checked' : ''} />
              <span class="switch-slider"></span>
            </label>
          </div>

          <div class="setting-row">
            <div class="setting-info">
              <p class="setting-title">দৈনিক অনুপস্থিতি রিমাইন্ডার</p>
              <p class="setting-desc">দিনে প্রথমবার অ্যাপ খুললে একটি স্মার্ট ব্যানার দেখানো হবে।</p>
            </div>
            <label class="switch">
              <input type="checkbox" id="set-daily-inactivity" ${settings.dailyInactivityReminder ? 'checked' : ''} />
              <span class="switch-slider"></span>
            </label>
          </div>

          <div class="setting-row">
            <div class="setting-info">
              <p class="setting-title">অসমাপ্ত কাজের রিমাইন্ডার</p>
              <p class="setting-desc">নির্দিষ্ট দিন পরপর অসম্পন্ন কাজের কথা মনে করিয়ে দেবে।</p>
            </div>
            <label class="switch">
              <input type="checkbox" id="set-three-day" ${settings.threeDayReminder ? 'checked' : ''} />
              <span class="switch-slider"></span>
            </label>
          </div>

          <div class="setting-row">
            <div class="setting-info">
              <p class="setting-title">রিমাইন্ডার পুনরাবৃত্তির ব্যবধান</p>
              <p class="setting-desc">কত দিন পরপর অসমাপ্ত কাজের রিমাইন্ডার পাবেন।</p>
            </div>
            <select id="set-freq-days" class="form-control" style="width:auto;min-width:120px;">
              <option value="1" ${Number(settings.reminderFrequencyDays) === 1 ? 'selected' : ''}>প্রতি ১ দিন</option>
              <option value="2" ${Number(settings.reminderFrequencyDays) === 2 ? 'selected' : ''}>প্রতি ২ দিন</option>
              <option value="3" ${Number(settings.reminderFrequencyDays) === 3 ? 'selected' : ''}>প্রতি ৩ দিন</option>
              <option value="5" ${Number(settings.reminderFrequencyDays) === 5 ? 'selected' : ''}>প্রতি ৫ দিন</option>
              <option value="7" ${Number(settings.reminderFrequencyDays) === 7 ? 'selected' : ''}>প্রতি ৭ দিন</option>
            </select>
          </div>

          <div class="setting-row">
            <div class="setting-info">
              <p class="setting-title">সময়সীমা (Deadline) রিমাইন্ডার</p>
              <p class="setting-desc">কাজের শেষ সময় ঘনিয়ে এলে বা পেরিয়ে গেলে সতর্ক করবে।</p>
            </div>
            <label class="switch">
              <input type="checkbox" id="set-deadline" ${settings.deadlineReminder ? 'checked' : ''} />
              <span class="switch-slider"></span>
            </label>
          </div>

          <div class="setting-row">
            <div class="setting-info">
              <p class="setting-title">ব্রাউজার নোটিফিকেশন</p>
              <p class="setting-desc">অ্যাপ খোলা অবস্থায় ডিভাইসে পপ-আপ নোটিফিকেশন পাঠাবে।</p>
            </div>
            <button type="button" class="btn ${perm === 'granted' ? 'btn-secondary' : 'btn-primary'} btn-sm" id="mw-req-notif-perm">
              ${perm === 'granted' ? 'অনুমোদিত' : 'অনুমতি দিন'}
            </button>
          </div>

          <div class="info-banner mt-3" style="margin-bottom:0;">
            <span class="info-banner-icon">${icon('info')}</span>
            <div class="info-banner-body">
              <p class="info-banner-title">গুরুত্বপূর্ণ তথ্য</p>
              <p class="info-banner-text">
                ব্রাউজার সম্পূর্ণ বন্ধ থাকলে লোকাল টাইমার দিয়ে নোটিফিকেশন পাঠানো সম্ভব নয়। ব্যাকগ্রাউন্ড নোটিফিকেশনের জন্য ভবিষ্যতে Web Push সার্ভার সংযুক্ত করতে হবে (প্রয়োজনীয় আর্কিটেকচার প্রস্তুত রাখা হয়েছে)।
              </p>
            </div>
          </div>
        </section>

        <!-- PWA Installation -->
        <section class="card">
          <div class="section-header">
            <h3 class="section-title">${icon('smartphone')} অ্যাপ ইনস্টলেশন (PWA)</h3>
            <span class="badge ${pwa.installed ? 'badge-completed' : 'badge-neutral'}">
              ${pwa.installed ? 'ইনস্টল করা আছে' : 'ব্রাউজার মোড'}
            </span>
          </div>

          ${pwa.installed ? `
            <p class="text-sm text-muted" style="margin:0;">My Work এখন আপনার ডিভাইসে একটি স্ট্যান্ডঅ্যালোন অ্যাপ হিসেবে ইনস্টল করা আছে।</p>
          ` : pwa.canInstall ? `
            <p class="text-sm text-muted mb-3">দ্রুত ব্যবহার এবং অফলাইন সুবিধার জন্য My Work সরাসরি আপনার ফোনে বা কম্পিউটারে ইনস্টল করুন।</p>
            <button type="button" class="btn btn-primary" id="mw-settings-install">
              ${icon('download')} এখনই ইনস্টল করুন
            </button>
          ` : pwa.isIOS ? `
            <p class="text-sm text-muted" style="margin:0;">
              <strong>iPhone / Safari ব্যবহারকারী:</strong> ব্রাউজারের নিচে <strong>Share</strong> আইকনে ট্যাপ করে <strong>"Add to Home Screen"</strong> নির্বাচন করুন।
            </p>
          ` : `
            <p class="text-sm text-muted" style="margin:0;">
              আপনার ব্রাউজারের মেনু থেকে <strong>"Install app"</strong> অথবা <strong>"Add to Home screen"</strong> নির্বাচন করে My Work ইনস্টল করতে পারবেন।
            </p>
          `}
        </section>

        <!-- Data Management -->
        <section class="card">
          <div class="section-header">
            <h3 class="section-title">${icon('database')} ডেটা ব্যবস্থাপনা ও ব্যাকআপ</h3>
          </div>

          <div class="flex flex-wrap gap-2 mb-4">
            <button type="button" class="btn btn-primary btn-sm" id="mw-export-json">
              ${icon('download')} JSON এক্সপোর্ট করুন
            </button>
            <label class="btn btn-secondary btn-sm" style="cursor:pointer;">
              ${icon('upload')} JSON ইমপোর্ট করুন
              <input type="file" id="mw-import-file" accept=".json,application/json" class="hidden" />
            </label>
          </div>

          <div class="setting-row">
            <div class="setting-info">
              <p class="setting-title">ক্যাশ ফাইল পরিষ্কার করুন</p>
              <p class="setting-desc">শুধু অফলাইন ক্যাশ মুছবে; আপনার সংরক্ষিত কাজগুলো অক্ষত থাকবে।</p>
            </div>
            <button type="button" class="btn btn-secondary btn-sm" id="mw-clear-cache">ক্যাশ মুছুন</button>
          </div>

          <div class="setting-row">
            <div class="setting-info">
              <p class="setting-title">সাময়িক ডেটা পরিষ্কার করুন</p>
              <p class="setting-desc">সেশন ফিল্টার ও সাময়িক UI তথ্য মুছবে; কাজগুলো অক্ষত থাকবে।</p>
            </div>
            <button type="button" class="btn btn-secondary btn-sm" id="mw-clear-temp">পরিষ্কার করুন</button>
          </div>

          <div class="setting-row">
            <div class="setting-info">
              <p class="setting-title">অ্যাপের কুকি মুছুন</p>
              <p class="setting-desc">কেবল এই সাইটের অ্যাক্সেসযোগ্য কুকি মুছে ফেলা সম্ভব (HttpOnly বা অন্য সাইটের কুকি নয়)।</p>
            </div>
            <button type="button" class="btn btn-secondary btn-sm" id="mw-clear-cookies">কুকি মুছুন</button>
          </div>

          <div class="setting-row">
            <div class="setting-info">
              <p class="setting-title" style="color:var(--overdue);">অ্যাপ্লিকেশন রিসেট করুন</p>
              <p class="setting-desc">সকল কাজ, নোটিফিকেশন ও সেটিংস স্থায়ীভাবে মুছে যাবে।</p>
            </div>
            <button type="button" class="btn btn-danger-soft btn-sm" id="mw-reset-app">সব ডেটা মুছুন</button>
          </div>
        </section>

        <!-- App Info -->
        <section class="card">
          <div class="section-header">
            <h3 class="section-title">${icon('shield')} অ্যাপ সম্পর্কে</h3>
          </div>
          <div class="detail-grid">
            <div class="detail-item">
              <div class="detail-label">অ্যাপের নাম</div>
              <div class="detail-value">My Work</div>
            </div>
            <div class="detail-item">
              <div class="detail-label">সংস্করণ</div>
              <div class="detail-value">১.০.০</div>
            </div>
            <div class="detail-item">
              <div class="detail-label">সংরক্ষিত ডেটার আকার</div>
              <div class="detail-value">${usageMB}</div>
            </div>
            <div class="detail-item">
              <div class="detail-label">সংযোগ অবস্থা</div>
              <div class="detail-value">${pwa.online ? 'অনলাইন' : 'অফলাইন'}</div>
            </div>
          </div>
          <p class="text-xs text-muted mt-3" style="margin-bottom:0;">
            সকল কাজ আপনার ব্রাউজারে (IndexedDB) ব্যক্তিগতভাবে সংরক্ষিত থাকে। কোনো এক্সটার্নাল সার্ভারে স্বয়ংক্রিয়ভাবে সিঙ্ক হয় না—তাই নিয়মিত JSON ব্যাকআপ নেওয়ার পরামর্শ দেওয়া হচ্ছে।
          </p>
        </section>
      </div>
    </div>
  `;

  // Save profile name
  document.getElementById('mw-save-name')?.addEventListener('click', async () => {
    const name = document.getElementById('mw-user-name').value.trim() || 'ব্যবহারকারী';
    const updated = await db.saveSettings({ ...settings, userName: name });
    if (onSettingsUpdated) onSettingsUpdated(updated);
    showToast('আপনার নাম সংরক্ষিত হয়েছে!', 'success');
  });

  // Theme selection
  container.querySelectorAll('[data-theme-opt]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const val = btn.getAttribute('data-theme-opt');
      themeManager.setPreference(val);
      container.querySelectorAll('[data-theme-opt]').forEach((b) => b.classList.toggle('active', b === btn));
      showToast('থিম পরিবর্তন করা হয়েছে।', 'success');
    });
  });

  // Toggle settings helper
  const saveToggles = async () => {
    const next = {
      ...settings,
      notificationsEnabled: document.getElementById('set-notif-enabled').checked,
      dailyInactivityReminder: document.getElementById('set-daily-inactivity').checked,
      threeDayReminder: document.getElementById('set-three-day').checked,
      deadlineReminder: document.getElementById('set-deadline').checked,
      reminderFrequencyDays: Number(document.getElementById('set-freq-days').value) || 3
    };
    await db.saveSettings(next);
    showToast('সেটিংস সংরক্ষিত হয়েছে!', 'success');
  };

  ['set-notif-enabled', 'set-daily-inactivity', 'set-three-day', 'set-deadline', 'set-freq-days'].forEach((id) => {
    document.getElementById(id)?.addEventListener('change', saveToggles);
  });

  // Browser notification permission
  document.getElementById('mw-req-notif-perm')?.addEventListener('click', async () => {
    const res = await notificationManager.requestPermission();
    if (res === 'granted') {
      showToast('ব্রাউজার নোটিফিকেশন চালু হয়েছে!', 'success');
    } else if (res === 'denied') {
      showToast('ব্রাউজার নোটিফিকেশনের অনুমতি দেওয়া হয়নি।', 'warning');
    } else {
      showToast('এই ব্রাউজারে নোটিফিকেশন সমর্থিত নয়।', 'error');
    }
    renderSettingsPage(container, onSettingsUpdated);
  });

  // PWA Install
  document.getElementById('mw-settings-install')?.addEventListener('click', async () => {
    const res = await pwaManager.promptInstall();
    if (res.outcome === 'accepted') {
      showToast('My Work সফলভাবে ইনস্টল হয়েছে!', 'success');
      renderSettingsPage(container, onSettingsUpdated);
    }
  });

  // Export JSON
  document.getElementById('mw-export-json')?.addEventListener('click', () => {
    const json = taskManager.exportAsJson();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `my-work-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('কাজের তালিকা JSON হিসেবে ডাউনলোড হয়েছে!', 'success');
  });

  // Import JSON
  document.getElementById('mw-import-file')?.addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const count = await taskManager.importFromJson(text);
      showToast(`${toBnDigits(count)}টি কাজ সফলভাবে ইমপোর্ট করা হয়েছে!`, 'success');
    } catch (err) {
      showToast(err.message || 'ইমপোর্ট করা যায়নি।', 'error');
    } finally {
      e.target.value = '';
    }
  });

  // Clear Cache
  document.getElementById('mw-clear-cache')?.addEventListener('click', async () => {
    const ok = await confirmDialog({
      title: 'ক্যাশ পরিষ্কার করবেন?',
      message: 'শুধু অফলাইন ক্যাশ ফাইলগুলো মুছে ফেলা হবে। আপনার কোনো কাজ মুছে যাবে না।',
      confirmText: 'হ্যাঁ, ক্যাশ মুছুন'
    });
    if (ok) {
      await pwaManager.clearCaches();
      showToast('অফলাইন ক্যাশ সফলভাবে পরিষ্কার করা হয়েছে!', 'success');
    }
  });

  // Clear Temp Data
  document.getElementById('mw-clear-temp')?.addEventListener('click', async () => {
    const ok = await confirmDialog({
      title: 'সাময়িক ডেটা পরিষ্কার করবেন?',
      message: 'ফিল্টার ও সাময়িক UI ডেটা মুছে ফেলা হবে। আপনার সংরক্ষিত কাজগুলো অক্ষত থাকবে।',
      confirmText: 'পরিষ্কার করুন'
    });
    if (ok) {
      storage.clearTemporaryData();
      showToast('সাময়িক ডেটা পরিষ্কার করা হয়েছে!', 'success');
    }
  });

  // Clear Cookies
  document.getElementById('mw-clear-cookies')?.addEventListener('click', async () => {
    const ok = await confirmDialog({
      title: 'অ্যাপের কুকি মুছবেন?',
      message: 'কেবল এই অ্যাপের অ্যাক্সেসযোগ্য কুকি মুছে ফেলা হবে। অন্য কোনো ওয়েবসাইটের বা HttpOnly কুকি মুছবে না।',
      confirmText: 'কুকি মুছুন'
    });
    if (ok) {
      const n = storage.clearAppCookies();
      showToast(`${toBnDigits(n)}টি কুকি মুছে ফেলা হয়েছে।`, 'info');
    }
  });

  // Reset App
  document.getElementById('mw-reset-app')?.addEventListener('click', async () => {
    const ok = await confirmDialog({
      title: 'সব ডেটা স্থায়ীভাবে মুছে ফেলবেন?',
      message: 'এই কাজটি বাতিল করা যাবে না! আপনার সকল কাজ, নোটিফিকেশন, রিমাইন্ডার ইতিহাস এবং সেটিংস সম্পূর্ণ মুছে যাবে।',
      confirmText: 'হ্যাঁ, রিসেট করুন',
      danger: true
    });
    if (ok) {
      await db.resetDatabase();
      storage.clearTemporaryData();
      await taskManager.load();
      await notificationManager.load();
      showToast('অ্যাপ্লিকেশন সফলভাবে রিসেট করা হয়েছে।', 'success');
      window.location.href = '/';
    }
  });

  // Refresh App
  document.getElementById('mw-refresh-app')?.addEventListener('click', () => {
    window.location.reload();
  });
}
