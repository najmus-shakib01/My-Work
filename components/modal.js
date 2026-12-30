/* =========================================================
   My Work — Accessible Modal & Confirmation Dialog
   ========================================================= */

import { icon } from './icons.js';
import { escapeHtml } from '../js/utils.js';

let activeCleanup = null;

export function closeModal() {
  const root = document.getElementById('modal-root');
  if (root) root.innerHTML = '';
  if (activeCleanup) {
    activeCleanup();
    activeCleanup = null;
  }
}

export function openModal({ title, bodyHtml, footerHtml = '', size = 'md', onMount = null }) {
  closeModal();
  const root = document.getElementById('modal-root');
  if (!root) return;

  const sizeClass = size === 'sm' ? 'modal-sm' : '';
  root.innerHTML = `
    <div class="modal-backdrop" id="mw-modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="mw-modal-title">
      <div class="modal-dialog ${sizeClass} modal-enter">
        <div class="modal-header">
          <h3 class="modal-title" id="mw-modal-title">${escapeHtml(title)}</h3>
          <button type="button" class="icon-btn" id="mw-modal-close" aria-label="বন্ধ করুন">
            ${icon('x')}
          </button>
        </div>
        <div class="modal-body">${bodyHtml}</div>
        ${footerHtml ? `<div class="modal-footer">${footerHtml}</div>` : ''}
      </div>
    </div>
  `;

  const backdrop = document.getElementById('mw-modal-backdrop');
  const closeBtn = document.getElementById('mw-modal-close');

  const onKeyDown = (e) => {
    if (e.key === 'Escape') closeModal();
  };

  closeBtn?.addEventListener('click', closeModal);
  backdrop?.addEventListener('click', (e) => {
    if (e.target === backdrop) closeModal();
  });
  document.addEventListener('keydown', onKeyDown);

  activeCleanup = () => document.removeEventListener('keydown', onKeyDown);

  if (typeof onMount === 'function') {
    onMount(root);
  }
}

export function confirmDialog({
  title = 'নিশ্চিত করুন',
  message,
  confirmText = 'হ্যাঁ, নিশ্চিত',
  cancelText = 'বাতিল',
  danger = false
}) {
  return new Promise((resolve) => {
    openModal({
      title,
      size: 'sm',
      bodyHtml: `<p style="margin:0;color:var(--text-secondary);font-size:0.95rem;">${escapeHtml(message)}</p>`,
      footerHtml: `
        <button type="button" class="btn btn-secondary" id="mw-confirm-cancel">${escapeHtml(cancelText)}</button>
        <button type="button" class="btn ${danger ? 'btn-danger' : 'btn-primary'}" id="mw-confirm-ok">${escapeHtml(confirmText)}</button>
      `,
      onMount() {
        document.getElementById('mw-confirm-cancel')?.addEventListener('click', () => {
          closeModal();
          resolve(false);
        });
        document.getElementById('mw-confirm-ok')?.addEventListener('click', () => {
          closeModal();
          resolve(true);
        });
        document.getElementById('mw-modal-close')?.addEventListener('click', () => resolve(false));
      }
    });
  });
}
