/**
 * Toast.js — Shared transient notification helper
 */

let hideTimer = null;

/**
 * Display a toast notification in #toast.
 * @param {string} message - Message to display
 * @param {number} [durationMs=3200] - Display duration in milliseconds
 */
export function showToast(message, durationMs = 3200) {
  const el = document.querySelector('#toast');
  if (!el) return;

  el.textContent = message;
  el.classList.add('show');

  clearTimeout(hideTimer);
  hideTimer = setTimeout(() => el.classList.remove('show'), durationMs);
}
