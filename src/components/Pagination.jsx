/**
 * Pagination.jsx
 * ──────────────
 * Maps to Spring Page<T> response structure.
 * Props:
 *   page        {number} — current 0-indexed page
 *   totalPages  {number}
 *   onPageChange {Function(newPage)}
 */
export default function Pagination({ page, totalPages, onPageChange }) {
  if (totalPages <= 1) return null;

  const pages = Array.from({ length: totalPages }, (_, i) => i);
  const displayPages = pages.filter(
    (p) => p === 0 || p === totalPages - 1 || Math.abs(p - page) <= 1
  );

  let lastRendered = -1;

  return (
    <nav className="pagination" aria-label="Pagination">
      <button
        className="pagination-btn"
        onClick={() => onPageChange(page - 1)}
        disabled={page === 0}
        aria-label="Previous page"
      >
        ‹
      </button>

      {displayPages.map((p) => {
        const showEllipsis = p - lastRendered > 1;
        lastRendered = p;
        return (
          <span key={p} style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            {showEllipsis && <span className="pagination-ellipsis">…</span>}
            <button
              className={`pagination-btn ${p === page ? 'pagination-btn--active' : ''}`}
              onClick={() => onPageChange(p)}
              aria-current={p === page ? 'page' : undefined}
            >
              {p + 1}
            </button>
          </span>
        );
      })}

      <button
        className="pagination-btn"
        onClick={() => onPageChange(page + 1)}
        disabled={page >= totalPages - 1}
        aria-label="Next page"
      >
        ›
      </button>
    </nav>
  );
}
