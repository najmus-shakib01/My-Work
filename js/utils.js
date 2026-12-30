/* =========================================================
   My Work — Utilities & Bangladeshi Bengali Localization
   ========================================================= */

const BN_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];

export const BN_MONTHS = [
  'জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন',
  'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'
];

export const BN_WEEKDAYS = [
  'রবিবার', 'সোমবার', 'মঙ্গলবার', 'বুধবার', 'বৃহস্পতিবার', 'শুক্রবার', 'শনিবার'
];

export const BN_WEEKDAYS_SHORT = ['রবি', 'সোম', 'মঙ্গল', 'বুধ', 'বৃহঃ', 'শুক্র', 'শনি'];

export const STATUS_LABELS = {
  pending: 'বাকি আছে',
  running: 'চলমান',
  completed: 'সম্পন্ন',
  overdue: 'মেয়াদোত্তীর্ণ'
};

export const PRIORITY_LABELS = {
  low: 'কম',
  medium: 'মাঝারি',
  high: 'উচ্চ',
  urgent: 'জরুরি'
};

export const PRIORITY_WEIGHT = {
  urgent: 4,
  high: 3,
  medium: 2,
  low: 1
};

export const CATEGORIES = [
  'অফিস',
  'ব্যক্তিগত',
  'পড়াশোনা',
  'পরিবার',
  'ফ্রিল্যান্স',
  'মিটিং',
  'অর্থায়ন',
  'স্বাস্থ্য',
  'অন্যান্য'
];

export const REMINDER_OPTIONS = [
  { value: 'none', label: 'রিমাইন্ডার নেই' },
  { value: 'at_time', label: 'নির্ধারিত সময়ে' },
  { value: '1_hour', label: '১ ঘণ্টা আগে' },
  { value: '1_day', label: '১ দিন আগে' },
  { value: '3_days', label: '৩ দিন আগে' }
];

export function toBnDigits(value) {
  return String(value ?? '').replace(/\d/g, (d) => BN_DIGITS[Number(d)]);
}

export function escapeHtml(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function generateId(prefix = 'mw') {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID()}`;
  }
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}

export function getLocalDateKey(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatBnDate(input, includeWeekday = false) {
  if (!input) return 'তারিখ নেই';
  const date = typeof input === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(input)
    ? parseLocalDate(input)
    : new Date(input);
  if (Number.isNaN(date.getTime())) return 'তারিখ নেই';
  const day = toBnDigits(date.getDate());
  const month = BN_MONTHS[date.getMonth()];
  const year = toBnDigits(date.getFullYear());
  const weekday = BN_WEEKDAYS[date.getDay()];
  return includeWeekday ? `${weekday}, ${day} ${month} ${year}` : `${day} ${month} ${year}`;
}

export function formatBnTime(timeStr) {
  if (!timeStr) return '';
  const parts = String(timeStr).split(':');
  if (parts.length < 2) return toBnDigits(timeStr);
  let hour = parseInt(parts[0], 10);
  const minute = parts[1].padStart(2, '0');
  if (Number.isNaN(hour)) return toBnDigits(timeStr);
  let period = 'ভোর';
  if (hour === 0) {
    period = 'রাত';
    hour = 12;
  } else if (hour >= 1 && hour < 4) {
    period = 'রাত';
  } else if (hour >= 4 && hour < 6) {
    period = 'ভোর';
  } else if (hour >= 6 && hour < 12) {
    period = 'সকাল';
  } else if (hour >= 12 && hour < 15) {
    period = 'দুপুর';
    if (hour > 12) hour -= 12;
  } else if (hour >= 15 && hour < 18) {
    period = 'বিকাল';
    hour -= 12;
  } else if (hour >= 18 && hour < 20) {
    period = 'সন্ধ্যা';
    hour -= 12;
  } else {
    period = 'রাত';
    hour -= 12;
  }
  return `${period} ${toBnDigits(hour)}:${toBnDigits(minute)}`;
}

export function formatRelativeTime(timestamp) {
  if (!timestamp) return '';
  const now = Date.now();
  const time = typeof timestamp === 'number' ? timestamp : new Date(timestamp).getTime();
  if (Number.isNaN(time)) return '';
  const diffSec = Math.floor((now - time) / 1000);
  if (diffSec < 45) return 'এইমাত্র';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${toBnDigits(diffMin)} মিনিট আগে`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${toBnDigits(diffHr)} ঘণ্টা আগে`;
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay === 1) return 'গতকাল';
  if (diffDay < 30) return `${toBnDigits(diffDay)} দিন আগে`;
  return formatBnDate(time);
}

export function parseLocalDate(dateStr) {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function getTaskDueDateTime(task) {
  if (!task || !task.dueDate) return null;
  const [y, m, d] = task.dueDate.split('-').map(Number);
  if (!y || !m || !d) return null;
  if (task.dueTime) {
    const [hh, mm] = task.dueTime.split(':').map(Number);
    return new Date(y, m - 1, d, Number.isNaN(hh) ? 23 : hh, Number.isNaN(mm) ? 59 : mm, 0, 0);
  }
  return new Date(y, m - 1, d, 23, 59, 59, 999);
}

export function isTaskOverdue(task) {
  if (!task || task.status === 'completed' || !task.dueDate) return false;
  const due = getTaskDueDateTime(task);
  if (!due) return false;
  return due.getTime() < Date.now();
}

export function isTaskDueToday(task) {
  if (!task || !task.dueDate) return false;
  return task.dueDate === getLocalDateKey(new Date());
}

export function getGreetingBn() {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 12) {
    return {
      title: 'সুপ্রভাত!',
      subtitle: 'চলুন, আজকের জরুরি কাজগুলো গুছিয়ে শেষ করি।'
    };
  }
  if (hour >= 12 && hour < 15) {
    return {
      title: 'শুভ দুপুর!',
      subtitle: 'আজকের বাকি কাজগুলো একবার দেখে নিন।'
    };
  }
  if (hour >= 15 && hour < 18) {
    return {
      title: 'শুভ বিকাল!',
      subtitle: 'দিন শেষ হওয়ার আগেই গুরুত্বপূর্ণ কাজগুলো এগিয়ে নিন।'
    };
  }
  if (hour >= 18 && hour < 21) {
    return {
      title: 'শুভ সন্ধ্যা!',
      subtitle: 'আজকের কাজের অগ্রগতি দেখে আগামীকালের প্রস্তুতি নিন।'
    };
  }
  return {
    title: 'শুভ রাত্রি!',
    subtitle: 'কোনো জরুরি দায়িত্ব বাকি থাকলে এখনই নোট করে রাখুন।'
  };
}

export function getReminderLabel(value) {
  const found = REMINDER_OPTIONS.find((o) => o.value === value);
  return found ? found.label : 'রিমাইন্ডার নেই';
}
