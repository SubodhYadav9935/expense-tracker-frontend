import { useEffect, useState, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { expenseService } from '../services/expenseService';
import CategoryBadge from '../components/CategoryBadge';
import Pagination from '../components/Pagination';
import Spinner from '../components/Spinner';
import Modal from '../components/Modal';
import AppLayout from '../layouts/AppLayout';
import { formatCurrency, formatDate } from '../utils/formatters';
import { CATEGORIES } from '../utils/categoryHelpers';
import toast from 'react-hot-toast';

/**
 * ExpensesPage.jsx
 * ────────────────
 * Full CRUD list view. Uses:
 *   GET /api/expenses                  (paginated)
 *   GET /api/expenses/search           (keyword)
 *   GET /api/expenses/category/:cat    (filter)
 *   DELETE /api/expenses/:id
 */
export default function ExpensesPage() {
  const navigate = useNavigate();

  // ── State ──────────────────────────────────────────
  const [expenses, setExpenses] = useState([]);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [loading, setLoading] = useState(true);

  const [keyword, setKeyword]         = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [category, setCategory]       = useState('');
  const [sortBy, setSortBy]           = useState('expenseDate');
  const [direction, setDirection]     = useState('desc');

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting]         = useState(false);

  // ── Fetch ──────────────────────────────────────────
  const fetchExpenses = useCallback(async () => {
    setLoading(true);
    try {
      let res;
      if (keyword) {
        res = await expenseService.searchExpenses({ keyword, page, size: 10 });
      } else if (category) {
        res = await expenseService.getByCategory(category, { page, size: 10 });
      } else {
        res = await expenseService.getAllExpenses({ page, size: 10, sortBy, direction });
      }
      const pageData = res.data;
      setExpenses(pageData.content || []);
      setTotalPages(pageData.totalPages || 0);
      setTotalElements(pageData.totalElements || 0);
    } catch (err) {
      toast.error('Failed to load expenses');
    } finally {
      setLoading(false);
    }
  }, [page, keyword, category, sortBy, direction]);

  useEffect(() => { fetchExpenses(); }, [fetchExpenses]);

  // ── Handlers ──────────────────────────────────────
  const handleSearch = (e) => {
    e.preventDefault();
    setKeyword(searchInput);
    setCategory('');
    setPage(0);
  };

  const handleClearSearch = () => {
    setKeyword('');
    setSearchInput('');
    setPage(0);
  };

  const handleCategoryFilter = (cat) => {
    setCategory(cat === category ? '' : cat);
    setKeyword('');
    setSearchInput('');
    setPage(0);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await expenseService.delete(deleteTarget.id);
      toast.success('Expense deleted!');
      setDeleteTarget(null);
      fetchExpenses();
    } catch {
      toast.error('Failed to delete expense');
    } finally {
      setDeleting(false);
    }
  };

  const toggleSort = (field) => {
    if (sortBy === field) {
      setDirection((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(field);
      setDirection('desc');
    }
    setPage(0);
  };

  const sortIcon = (field) => {
    if (sortBy !== field) return '↕';
    return direction === 'asc' ? '↑' : '↓';
  };

  return (
    <AppLayout>
      {/* ── Header ──────────────────────────────── */}
      <div className="page-header">
        <div>
          <h1 className="page-title">Expenses</h1>
          <p className="page-subtitle">
            {totalElements} total expense{totalElements !== 1 ? 's' : ''}
          </p>
        </div>
        <Link to="/expenses/new" className="btn btn--primary" id="add-expense-btn">
          + Add Expense
        </Link>
      </div>

      {/* ── Search Bar ──────────────────────────── */}
      <form className="search-bar" onSubmit={handleSearch}>
        <input
          id="expense-search-input"
          type="text"
          className="form-input search-input"
          placeholder="Search by title…"
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
        />
        <button type="submit" className="btn btn--primary btn--sm" id="search-btn">
          Search
        </button>
        {keyword && (
          <button type="button" className="btn btn--ghost btn--sm" onClick={handleClearSearch}>
            ✕ Clear
          </button>
        )}
      </form>

      {/* ── Category Filter Pills ────────────────── */}
      <div className="filter-pills">
        <span className="filter-label">Filter:</span>
        {CATEGORIES.map((cat) => (
          <button
            key={cat.value}
            className={`filter-pill ${category === cat.value ? 'filter-pill--active' : ''}`}
            style={{ '--pill-color': cat.color }}
            onClick={() => handleCategoryFilter(cat.value)}
            id={`filter-${cat.value.toLowerCase()}`}
          >
            {cat.emoji} {cat.label}
          </button>
        ))}
        {category && (
          <button className="btn btn--ghost btn--sm" onClick={() => setCategory('')}>
            ✕ All
          </button>
        )}
      </div>

      {/* ── Table ───────────────────────────────── */}
      {loading ? (
        <Spinner fullPage />
      ) : expenses.length === 0 ? (
        <div className="empty-state">
          <p className="empty-state-icon">🔍</p>
          <p>{keyword ? `No results for "${keyword}"` : 'No expenses found'}</p>
          {!keyword && (
            <Link to="/expenses/new" className="btn btn--primary btn--sm">
              Add your first expense
            </Link>
          )}
        </div>
      ) : (
        <>
          <div className="table-wrapper">
            <table className="expense-table" id="expenses-table">
              <thead>
                <tr>
                  <th>Category</th>
                  <th>
                    <button className="sort-btn" onClick={() => toggleSort('title')}>
                      Title {sortIcon('title')}
                    </button>
                  </th>
                  <th>
                    <button className="sort-btn" onClick={() => toggleSort('amount')}>
                      Amount {sortIcon('amount')}
                    </button>
                  </th>
                  <th>
                    <button className="sort-btn" onClick={() => toggleSort('expenseDate')}>
                      Date {sortIcon('expenseDate')}
                    </button>
                  </th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {expenses.map((exp) => (
                  <tr key={exp.id} className="expense-row">
                    <td><CategoryBadge category={exp.category} /></td>
                    <td className="expense-title-cell">{exp.title}</td>
                    <td className="expense-amount-cell">{formatCurrency(exp.amount)}</td>
                    <td>{formatDate(exp.expenseDate)}</td>
                    <td>
                      <div className="action-btns">
                        <button
                          className="btn btn--ghost btn--sm"
                          onClick={() => navigate(`/expenses/${exp.id}/edit`)}
                          id={`edit-${exp.id}`}
                          title="Edit"
                        >
                          ✏️
                        </button>
                        <button
                          className="btn btn--danger btn--sm"
                          onClick={() => setDeleteTarget(exp)}
                          id={`delete-${exp.id}`}
                          title="Delete"
                        >
                          🗑️
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
        </>
      )}

      {/* ── Delete Confirmation Modal ─────────────── */}
      <Modal
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        title="Delete Expense"
      >
        <p>
          Are you sure you want to delete{' '}
          <strong>"{deleteTarget?.title}"</strong>? This action cannot be undone.
        </p>
        <div className="modal-actions">
          <button className="btn btn--ghost" onClick={() => setDeleteTarget(null)}>
            Cancel
          </button>
          <button
            className="btn btn--danger"
            onClick={handleDelete}
            disabled={deleting}
            id="confirm-delete-btn"
          >
            {deleting ? 'Deleting…' : '🗑️ Delete'}
          </button>
        </div>
      </Modal>
    </AppLayout>
  );
}
