/* =========================================================
   My Work — Task Create / Edit Form Component
   ========================================================= */

import { icon } from './icons.js';
import {
  escapeHtml,
  getLocalDateKey,
  REMINDER_OPTIONS
} from '../js/utils.js';
import { taskManager } from '../js/task-manager.js';
import { router } from '../js/router.js';
import { showToast } from './toast.js';

export function renderTaskFormPage(container, existingTask = null) {
  const isEdit = Boolean(existingTask);
  const t = existingTask || {
    title: '',
    description: '',
    assignedBy: '',
    priority: 'medium',
    status: 'pending',
    reminder: '1_day'
  };

  container.innerHTML = `
    <div class="page-enter">
      <div class="page-header">
        <div>
          <h2>${isEdit ? 'কাজ সম্পাদনা করুন' : 'নতুন কাজ যোগ করুন'}</h2>
          <p>${isEdit ? 'কাজের তথ্য পরিবর্তন করে সংরক্ষণ করুন।' : 'আপনার দায়িত্ব বা দৈনন্দিন কাজটির তথ্য লিখুন। শুরুর তারিখ স্বয়ংক্রিয়ভাবে যুক্ত হবে।'}</p>
        </div>
        <button type="button" class="btn btn-secondary btn-sm" id="mw-form-back">
          ${icon('arrowLeft')} ফিরে যান
        </button>
      </div>

      <form class="card" id="mw-task-form" novalidate>
        <div class="form-grid">
          <div class="form-group">
            <label class="form-label" for="task-title">কাজের শিরোনাম <span class="req">*</span></label>
            <input type="text" id="task-title" name="title" class="form-control"
              placeholder="যেমন: অফিসের মাসিক রিপোর্ট জমা দেওয়া"
              value="${escapeHtml(t.title)}" required maxlength="160" />
            <div class="form-hint" id="task-title-error" style="color:var(--overdue);display:none;"></div>
          </div>

          <div class="form-group">
            <label class="form-label" for="task-desc">কাজের বিবরণ (ঐচ্ছিক)</label>
            <textarea id="task-desc" name="description" class="form-control"
              placeholder="কাজটি সম্পর্কে বিস্তারিত তথ্য লিখুন...">${escapeHtml(t.description)}</textarea>
          </div>

          <div class="form-grid form-grid-2">
            <div class="form-group">
              <label class="form-label" for="task-assigned">যিনি দায়িত্ব দিয়েছেন (ঐচ্ছিক)</label>
              <input type="text" id="task-assigned" name="assignedBy" class="form-control"
                placeholder="যেমন: ম্যানেজার, বস, ক্লায়েন্ট"
                value="${escapeHtml(t.assignedBy)}" />
            </div>

            <div class="form-group">
              <label class="form-label" for="task-reminder">রিমাইন্ডার</label>
              <select id="task-reminder" name="reminder" class="form-control">
                ${REMINDER_OPTIONS.map((opt) => `<option value="${opt.value}" ${t.reminder === opt.value ? 'selected' : ''}>${opt.label}</option>`).join('')}
              </select>
            </div>
          </div>

          <div class="form-group">
            <label class="form-label" for="task-priority">গুরুত্ব (Priority)</label>
            <select id="task-priority" name="priority" class="form-control">
              <option value="low" ${t.priority === 'low' ? 'selected' : ''}>কম</option>
              <option value="medium" ${t.priority === 'medium' ? 'selected' : ''}>মাঝারি</option>
              <option value="high" ${t.priority === 'high' ? 'selected' : ''}>উচ্চ</option>
              <option value="urgent" ${t.priority === 'urgent' ? 'selected' : ''}>জরুরি</option>
            </select>
          </div>

          <div class="flex flex-wrap gap-2" style="justify-content:flex-end;margin-top:6px;">
            <button type="button" class="btn btn-secondary" id="mw-form-cancel">বাতিল</button>
            <button type="submit" class="btn btn-primary" id="mw-form-submit">
              ${icon(isEdit ? 'check' : 'plus')}
              ${isEdit ? 'পরিবর্তন সংরক্ষণ করুন' : 'কাজ সংরক্ষণ করুন'}
            </button>
          </div>
        </div>
      </form>
    </div>
  `;

  const goBack = () => {
    if (window.history.length > 1) {
      window.history.back();
    } else {
      router.navigate('/tasks');
    }
  };

  document.getElementById('mw-form-back')?.addEventListener('click', goBack);
  document.getElementById('mw-form-cancel')?.addEventListener('click', goBack);

  document.getElementById('mw-task-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    const errEl = document.getElementById('task-title-error');
    const titleVal = form.title.value.trim();

    if (!titleVal) {
      errEl.textContent = 'অনুগ্রহ করে কাজের শিরোনাম লিখুন।';
      errEl.style.display = 'block';
      form.title.focus();
      return;
    }
    errEl.style.display = 'none';

    const payload = {
      title: titleVal,
      description: form.description.value,
      assignedBy: form.assignedBy.value,
      priority: form.priority.value,
      reminder: form.reminder.value
    };

    if (!isEdit) {
      payload.status = 'pending';
      payload.startDate = getLocalDateKey(new Date());
    }

    try {
      if (isEdit) {
        await taskManager.update(existingTask.id, payload);
        showToast('কাজটি সফলভাবে হালনাগাদ করা হয়েছে!', 'success');
        router.navigate(`/tasks/${existingTask.id}`);
      } else {
        const created = await taskManager.create(payload);
        showToast('নতুন কাজ সফলভাবে যোগ করা হয়েছে!', 'success');
        router.navigate(`/tasks/${created.id}`);
      }
    } catch (err) {
      showToast(err.message || 'কিছু একটা সমস্যা হয়েছে। আবার চেষ্টা করুন।', 'error');
    }
  });
}
