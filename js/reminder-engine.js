/* =========================================================
   My Work — Smart Reminder Engine (Level 1 Local Engine)
   1. Daily inactivity reminder (once per day)
   2. 3-day unfinished task reminder (repeats every N days)
   3. Due date & overdue reminders (deduplicated)
   ========================================================= */

import * as db from './database.js';
import { storage } from './storage.js';
import { notificationManager } from './notification-manager.js';
import { taskManager } from './task-manager.js';
import { getLocalDateKey, getTaskDueDateTime, isTaskOverdue, toBnDigits } from './utils.js';

const MS_DAY = 24 * 60 * 60 * 1000;
const MS_HOUR = 60 * 60 * 1000;

let inactivityBannerData = null;

export const reminderEngine = {
  getInactivityBanner() {
    return inactivityBannerData;
  },

  dismissInactivityBanner() {
    inactivityBannerData = null;
    storage.setLocal(storage.KEYS.DAILY_BANNER_SHOWN_DATE, getLocalDateKey(new Date()));
  },

  async runChecks() {
    const settings = (await db.getSettings()) || db.DEFAULT_SETTINGS;
    if (!settings.notificationsEnabled) return;

    await this.checkDailyInactivity(settings);
    await this.checkUnfinishedTasks(settings);
    await this.checkDueDateReminders(settings);
  },

  async checkDailyInactivity(settings) {
    const todayKey = getLocalDateKey(new Date());
    const lastActiveDate = storage.getLocal(storage.KEYS.LAST_ACTIVE_DATE, null);
    const bannerShownDate = storage.getLocal(storage.KEYS.DAILY_BANNER_SHOWN_DATE, null);

    if (settings.dailyInactivityReminder && lastActiveDate !== todayKey && bannerShownDate !== todayKey) {
      inactivityBannerData = {
        title: 'আজকের কাজের খোঁজ নিন',
        message: 'আরে! আজকে আপনি এখনো My Work-এ প্রবেশ করেননি। আপনার কাজগুলো একবার দেখে নিন।'
      };

      const historyKey = `inactivity_${todayKey}`;
      const seen = await db.getReminderHistoryItem(historyKey);
      if (!seen) {
        await db.saveReminderHistoryItem({
          key: historyKey,
          type: 'inactivity',
          taskId: null,
          sentAt: Date.now()
        });
        await notificationManager.add({
          type: 'inactivity',
          title: 'আজকের কাজের খোঁজ নিন',
          message: 'আরে! আজকে আপনি এখনো My Work-এ প্রবেশ করেননি। আপনার কাজগুলো একবার দেখে নিন।',
          showBrowser: false
        });
      }
      storage.setLocal(storage.KEYS.DAILY_BANNER_SHOWN_DATE, todayKey);
    }

    // Update visit timestamps after comparison
    storage.setLocal(storage.KEYS.LAST_VISIT_AT, new Date().toISOString());
    storage.setLocal(storage.KEYS.LAST_ACTIVE_DATE, todayKey);
  },

  async checkUnfinishedTasks(settings) {
    if (!settings.threeDayReminder) return;

    const intervalDays = Math.max(1, Number(settings.reminderFrequencyDays) || 3);
    const intervalMs = intervalDays * MS_DAY;
    const now = Date.now();
    const tasks = taskManager.getAll();

    for (const task of tasks) {
      if (task.status === 'completed') continue;

      const baseline = task.lastReminderAt || task.createdAt || now;
      if (now - baseline < intervalMs) continue;

      const nextCount = (task.reminderCount || 0) + 1;
      const historyKey = `unfinished_${task.id}_${nextCount}`;
      const existingLog = await db.getReminderHistoryItem(historyKey);
      if (existingLog) continue;

      const daysAgo = Math.max(intervalDays, Math.floor((now - baseline) / MS_DAY));
      await db.saveReminderHistoryItem({
        key: historyKey,
        type: 'unfinished',
        taskId: task.id,
        sentAt: now
      });

      const updatedTask = {
        ...task,
        lastReminderAt: now,
        reminderCount: nextCount,
        updatedAt: now
      };
      await db.updateTask(updatedTask);

      await notificationManager.add({
        type: 'reminder',
        title: `অসমাপ্ত কাজের রিমাইন্ডার (${toBnDigits(daysAgo)} দিন)`,
        message: `আপনি "${task.title}" কাজটি এখনো সম্পন্ন করেননি। কাজটি একবার দেখে নিন।`,
        taskId: task.id,
        showBrowser: true
      });
    }
    await taskManager.load();
  },

  async checkDueDateReminders(settings) {
    if (!settings.deadlineReminder) return;

    const now = Date.now();
    const tasks = taskManager.getAll();

    for (const task of tasks) {
      if (task.status === 'completed' || !task.dueDate) continue;

      const due = getTaskDueDateTime(task);
      if (!due) continue;
      const diffMs = due.getTime() - now;

      // Overdue alert (once per day per overdue task)
      if (isTaskOverdue(task)) {
        const overdueKey = `overdue_${task.id}_${getLocalDateKey(new Date())}`;
        if (!(await db.getReminderHistoryItem(overdueKey))) {
          await db.saveReminderHistoryItem({
            key: overdueKey,
            type: 'overdue',
            taskId: task.id,
            sentAt: now
          });
          await notificationManager.add({
            type: 'overdue',
            title: 'কাজের সময়সীমা পেরিয়ে গেছে!',
            message: `"${task.title}" কাজটির নির্ধারিত সময় শেষ হয়ে গেছে। দ্রুত সম্পন্ন করুন।`,
            taskId: task.id,
            showBrowser: true
          });
        }
        continue;
      }

      // Upcoming deadline reminder based on user preference
      if (!task.reminder || task.reminder === 'none') continue;

      let threshold = 0;
      let labelText = '';
      if (task.reminder === 'at_time') {
        threshold = 10 * 60 * 1000;
        labelText = 'নির্ধারিত সময় প্রায় এসে গেছে';
      } else if (task.reminder === '1_hour') {
        threshold = MS_HOUR;
        labelText = 'আর ১ ঘণ্টার কম সময় বাকি';
      } else if (task.reminder === '1_day') {
        threshold = MS_DAY;
        labelText = 'আগামী ২৪ ঘণ্টার মধ্যে শেষ করতে হবে';
      } else if (task.reminder === '3_days') {
        threshold = 3 * MS_DAY;
        labelText = 'আগামী ৩ দিনের মধ্যে শেষ করতে হবে';
      }

      if (diffMs > 0 && diffMs <= threshold) {
        const key = `deadline_${task.id}_${task.reminder}_${task.dueDate}`;
        if (!(await db.getReminderHistoryItem(key))) {
          await db.saveReminderHistoryItem({
            key: key,
            type: 'deadline',
            taskId: task.id,
            sentAt: now
          });
          await notificationManager.add({
            type: 'deadline',
            title: 'আসন্ন সময়সীমার রিমাইন্ডার',
            message: `"${task.title}" — ${labelText}।`,
            taskId: task.id,
            showBrowser: true
          });
        }
      }
    }
  }
};
