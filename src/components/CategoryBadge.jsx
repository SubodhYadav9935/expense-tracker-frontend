import { getCategoryMeta } from '../utils/categoryHelpers';

/**
 * CategoryBadge.jsx
 * ─────────────────
 * Small pill badge showing category with emoji + color.
 */
export default function CategoryBadge({ category }) {
  const meta = getCategoryMeta(category);
  return (
    <span
      className="category-badge"
      style={{ '--badge-color': meta.color }}
    >
      {meta.emoji} {meta.label}
    </span>
  );
}
