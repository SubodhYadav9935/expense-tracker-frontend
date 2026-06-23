/**
 * categoryHelpers.js
 * ──────────────────
 * Maps ExpenseCategory enum values to UI metadata.
 * Matches the backend enum: FOOD, TRAVEL, SHOPPING, BILLS, ENTERTAINMENT
 */

export const CATEGORIES = [
  { value: 'FOOD',          label: 'Food',          emoji: '🍔', color: '#f97316' },
  { value: 'TRAVEL',        label: 'Travel',        emoji: '✈️', color: '#3b82f6' },
  { value: 'SHOPPING',      label: 'Shopping',      emoji: '🛍️', color: '#a855f7' },
  { value: 'BILLS',         label: 'Bills',         emoji: '📋', color: '#ef4444' },
  { value: 'ENTERTAINMENT', label: 'Entertainment', emoji: '🎬', color: '#10b981' },
];

const CATEGORY_MAP = Object.fromEntries(CATEGORIES.map((c) => [c.value, c]));

export function getCategoryMeta(categoryValue) {
  return CATEGORY_MAP[categoryValue] || { value: categoryValue, label: categoryValue, emoji: '💸', color: '#6b7280' };
}

export function getCategoryColor(categoryValue) {
  return getCategoryMeta(categoryValue).color;
}

export function getCategoryEmoji(categoryValue) {
  return getCategoryMeta(categoryValue).emoji;
}

export function getCategoryLabel(categoryValue) {
  return getCategoryMeta(categoryValue).label;
}

/** Colors array for Recharts pie chart (in CATEGORIES order) */
export const CHART_COLORS = CATEGORIES.map((c) => c.color);
