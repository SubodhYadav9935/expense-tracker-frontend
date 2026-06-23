/**
 * formatters.js
 * ─────────────
 * Currency and date formatting utilities.
 */

/** Format a number as Indian Rupee currency */
export function formatCurrency(amount) {
  if (amount === null || amount === undefined) return '₹0.00';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
  }).format(amount);
}

/** Format ISO date string → "Jan 15, 2024" */
export function formatDate(dateStr) {
  if (!dateStr) return '—';
  const date = new Date(dateStr + 'T00:00:00'); // ensure no TZ shift
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

/** Format ISO datetime → "Jan 15, 2024 10:30 AM" */
export function formatDateTime(dateTimeStr) {
  if (!dateTimeStr) return '—';
  return new Date(dateTimeStr).toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

/** Get current month name + year: "January 2024" */
export function currentMonthLabel() {
  return new Date().toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
}

/** Truncate long strings */
export function truncate(str, max = 40) {
  if (!str) return '';
  return str.length > max ? str.substring(0, max) + '…' : str;
}
