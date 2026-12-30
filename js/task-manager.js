/* =========================================================
   My Work — Task Manager (CRUD, Filters, Sort, Stats)
   ========================================================= */

import * as db from './database.js';
import { notificationManager } from './notification-manager.js';
import {
  generateId,
  getTaskDueDateTime,
  isTaskDueToday,
  isTaskOverdue,
  PRIORITY_WEIGHT
} from './utils.js';

let tasksCache = [];
const listeners = new Set();

function emit() {
  for (const fn of listeners) {
    try { fn(tasksCache); } catch {}
  }
}

function validateTaskInput(data) {
  const title = String(data.title || '').trim();
  if (!title) {
    throw new Error('কাজের শিরোনাম লেখা বাধ্যতামূলক।');
  }
  if (title.length > 160) {
    throw new Error('কাজের শিরোনাম ১৬০ অক্ষরের মধ্যে রাখুন।');
  }

  const allowedStatus = ['pending', 'running', 'completed'];
  const allowedPriority = ['low', 'medium', 'high', 'urgent'];
  const allowedReminder = ['none', 'at_time', '1_hour', '1_day', '3_days'];

  const status = allowedStatus.includes(data.status) ? data.status : 'pending';
  const priority = allowedPriority.includes(data.priority) ? data.priority : 'medium';
  const reminder = allowedReminder.includes(data.reminder) ? data.reminder : '1_day';

  return {
    title,
    description: String(data.description || '').trim(),
    assignedBy: String(data.assignedBy || '').trim(),
    category: String(data.category || '').trim(),
    priority,
    status,
    startDate: String(data.startDate || '').trim(),
    dueDate: String(data.dueDate || '').trim(),
    dueTime: String(data.dueTime || '').trim(),
    reminder,
    notes: String(data.notes || '').trim()
  };
}

export const taskManager = {
  subscribe(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  },

  async load() {
    tasksCache = await db.getTasks();
    emit();
    return tasksCache;
  },

  getAll() {
    return tasksCache;
  },

  getById(id) {
    return tasksCache.find((t) => t.id === id) || null;
  },

  async create(input) {
    const clean = validateTaskInput(input);
    const now = Date.now();
    const task = {
      id: generateId('task'),
      ...clean,
      createdAt: now,
      updatedAt: now,
      completedAt: clean.status === 'completed' ? now : null,
      lastReminderAt: null,
      reminderCount: 0
    };

    await db.addTask(task);
    tasksCache = [task, ...tasksCache];
    await db.logActivity({
      id: generateId('act'),
      type: 'task_created',
      taskId: task.id,
      title: task.title,
      createdAt: now
    });
    emit();
    return task;
  },

  async update(id, input) {
    const existing = this.getById(id);
    if (!existing) throw new Error('কাজটি খুঁজে পাওয়া যায়নি।');
    const clean = validateTaskInput({ ...existing, ...input });
    const now = Date.now();

    const updated = {
      ...existing,
      ...clean,
      updatedAt: now,
      completedAt:
        clean.status === 'completed'
          ? (existing.completedAt || now)
          : null
    };

    await db.updateTask(updated);
    tasksCache = tasksCache.map((t) => (t.id === id ? updated : t));
    emit();
    return updated;
  },

  async setStatus(id, newStatus) {
    const existing = this.getById(id);
    if (!existing) throw new Error('কাজটি খুঁজে পাওয়া যায়নি।');
    if (!['pending', 'running', 'completed'].includes(newStatus)) {
      throw new Error('অবৈধ স্ট্যাটাস।');
    }

    const now = Date.now();
    const updated = {
      ...existing,
      status: newStatus,
      updatedAt: now,
      completedAt: newStatus === 'completed' ? now : null
    };

    await db.updateTask(updated);
    tasksCache = tasksCache.map((t) => (t.id === id ? updated : t));

    if (newStatus === 'completed') {
      await notificationManager.add({
        type: 'completed',
        title: 'কাজ সম্পন্ন হয়েছে!',
        message: `আপনি "${updated.title}" কাজটি সফলভাবে শেষ করেছেন।`,
        taskId: updated.id,
        showBrowser: false
      });
      await db.logActivity({
        id: generateId('act'),
        type: 'task_completed',
        taskId: updated.id,
        title: updated.title,
        createdAt: now
      });
    }

    emit();
    return updated;
  },

  async remove(id) {
    const existing = this.getById(id);
    if (!existing) throw new Error('কাজটি খুঁজে পাওয়া যায়নি।');
    await db.deleteTask(id);
    tasksCache = tasksCache.filter((t) => t.id !== id);
    await db.logActivity({
      id: generateId('act'),
      type: 'task_deleted',
      taskId: id,
      title: existing.title,
      createdAt: Date.now()
    });
    emit();
    return true;
  },

  getStats() {
    const total = tasksCache.length;
    const completed = tasksCache.filter((t) => t.status === 'completed').length;
    const pending = tasksCache.filter((t) => t.status === 'pending').length;
    const running = tasksCache.filter((t) => t.status === 'running').length;
    const overdue = tasksCache.filter((t) => isTaskOverdue(t)).length;
    const todayTotal = tasksCache.filter((t) => isTaskDueToday(t)).length;
    const todayCompleted = tasksCache.filter((t) => isTaskDueToday(t) && t.status === 'completed').length;
    const completionRate = total === 0 ? 0 : Math.round((completed / total) * 100);

    return {
      total,
      completed,
      pending,
      running,
      active: pending + running,
      overdue,
      todayTotal,
      todayCompleted,
      completionRate
    };
  },

  filterAndSort({
    search = '',
    status = 'all',
    priority = 'all',
    category = 'all',
    sort = 'newest',
    dueDate = null
  } = {}) {
    const q = search.trim().toLowerCase();

    let result = tasksCache.filter((task) => {
      if (status === 'overdue') {
        if (!isTaskOverdue(task)) return false;
      } else if (status && status !== 'all') {
        if (task.status !== status) return false;
      }

      if (priority && priority !== 'all' && task.priority !== priority) {
        return false;
      }

      if (category && category !== 'all' && task.category !== category) {
        return false;
      }

      if (dueDate && task.dueDate !== dueDate) {
        return false;
      }

      if (q) {
        const hay = `${task.title} ${task.description} ${task.assignedBy} ${task.category} ${task.notes}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }

      return true;
    });

    result = [...result];
    switch (sort) {
      case 'oldest':
        result.sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));
        break;
      case 'deadline':
        result.sort((a, b) => {
          const da = getTaskDueDateTime(a)?.getTime() ?? Number.MAX_SAFE_INTEGER;
          const dbTime = getTaskDueDateTime(b)?.getTime() ?? Number.MAX_SAFE_INTEGER;
          return da - dbTime;
        });
        break;
      case 'priority':
        result.sort((a, b) => (PRIORITY_WEIGHT[b.priority] || 0) - (PRIORITY_WEIGHT[a.priority] || 0));
        break;
      case 'newest':
      default:
        result.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
        break;
    }

    return result;
  },

  async importFromJson(jsonText) {
    let parsed;
    try {
      parsed = JSON.parse(jsonText);
    } catch {
      throw new Error('ফাইলটি সঠিক JSON ফরম্যাটে নেই।');
    }

    const list = Array.isArray(parsed) ? parsed : (Array.isArray(parsed?.tasks) ? parsed.tasks : null);
    if (!list) {
      throw new Error('JSON ফাইলে কোনো বৈধ কাজের তালিকা পাওয়া যায়নি।');
    }

    let imported = 0;
    const existingIds = new Set(tasksCache.map((t) => t.id));

    for (const raw of list) {
      if (!raw || typeof raw !== 'object' || !String(raw.title || '').trim()) continue;
      const clean = validateTaskInput(raw);
      const id = raw.id && typeof raw.id === 'string' && !existingIds.has(raw.id)
        ? raw.id
        : generateId('task');
      existingIds.add(id);

      const now = Date.now();
      const task = {
        id,
        ...clean,
        createdAt: Number(raw.createdAt) || now,
        updatedAt: Number(raw.updatedAt) || now,
        completedAt: clean.status === 'completed' ? (Number(raw.completedAt) || now) : null,
        lastReminderAt: raw.lastReminderAt || null,
        reminderCount: Number(raw.reminderCount) || 0
      };
      await db.updateTask(task);
      imported++;
    }

    await this.load();
    return imported;
  },

  exportAsJson() {
    return JSON.stringify(
      {
        app: 'My Work',
        version: '1.0.0',
        exportedAt: new Date().toISOString(),
        tasks: tasksCache
      },
      null,
      2
    );
  }
};
