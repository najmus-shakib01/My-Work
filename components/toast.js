/* =========================================================
   My Work — Toast Notification Component
   ========================================================= */

import { icon } from './icons.js';
import { escapeHtml } from '../js/utils.js';

const TYPE_ICONS = {
  success: 'checkCircle',
  error: 'alertCircle',
  warning: 'alertTriangle',
  info: 'info'
};

export function showToast(message, type = 'info', duration = 3000) {
  const root = document.getElementById('toast-root');
  if (!root) return;

  const el = document.createElement('div');
  el.className = `toast ${type} toast-enter`;
  el.setAttribute('role', 'status');
  el.innerHTML = `${icon(TYPE_ICONS[type] || 'info')}<span>${escapeHtml(message)}</span>`;
  root.appendChild(el);

  setTimeout(() => {
    el.classList.add('toast-exit');
    setTimeout(() => el.remove(), 220);
  }, duration);
}
