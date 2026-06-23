import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { expenseService } from '../services/expenseService';
import AppLayout from '../layouts/AppLayout';
import Spinner from '../components/Spinner';
import { CATEGORIES } from '../utils/categoryHelpers';
import toast from 'react-hot-toast';

/**
 * ExpenseFormPage.jsx
 * ────────────────────
 * Dual-mode: Create (POST /api/expenses) & Edit (PUT /api/expenses/:id)
 *
 * Validation mirrors backend ExpenseRequest:
 *   title: required, 2-200 chars
 *   amount: required, 0.01 – 9999999.99, max 2 decimal places
 *   category: required enum
 *   expenseDate: required, not in future
 */
export default function ExpenseFormPage() {
  const { id } = useParams();   // undefined for create mode
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [form, setForm] = useState({
    title: '',
    amount: '',
    category: '',
    expenseDate: new Date().toISOString().split('T')[0], // today's date
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(isEdit);
  const [submitting, setSubmitting] = useState(false);

  // Load existing expense for edit mode
  useEffect(() => {
    if (!isEdit) return;
    const load = async () => {
      try {
        const res = await expenseService.getById(id);
        const e = res.data;
        setForm({
          title: e.title,
          amount: String(e.amount),
          category: e.category,
          expenseDate: e.expenseDate,
        });
      } catch {
        toast.error('Failed to load expense');
        navigate('/expenses');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id, isEdit, navigate]);

  const validate = () => {
    const e = {};
    if (!form.title.trim()) e.title = 'Title is required';
    else if (form.title.trim().length < 2) e.title = 'Title must be at least 2 characters';
    else if (form.title.trim().length > 200) e.title = 'Title must be at most 200 characters';

    const amt = parseFloat(form.amount);
    if (!form.amount) e.amount = 'Amount is required';
    else if (isNaN(amt) || amt <= 0) e.amount = 'Amount must be greater than 0';
    else if (amt > 9999999.99) e.amount = 'Amount exceeds maximum allowed (9,999,999.99)';
    else if (!/^\d+(\.\d{0,2})?$/.test(form.amount)) e.amount = 'At most 2 decimal places allowed';

    if (!form.category) e.category = 'Category is required';

    if (!form.expenseDate) e.expenseDate = 'Date is required';
    else if (new Date(form.expenseDate) > new Date()) e.expenseDate = 'Date cannot be in the future';

    return e;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((p) => ({ ...p, [name]: value }));
    if (errors[name]) setErrors((p) => ({ ...p, [name]: '' }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const v = validate();
    if (Object.keys(v).length > 0) { setErrors(v); return; }

    const payload = {
      title: form.title.trim(),
      amount: parseFloat(form.amount),
      category: form.category,
      expenseDate: form.expenseDate,
    };

    setSubmitting(true);
    try {
      if (isEdit) {
        await expenseService.update(id, payload);
        toast.success('Expense updated! ✅');
      } else {
        await expenseService.create(payload);
        toast.success('Expense added! ✅');
      }
      navigate('/expenses');
    } catch (err) {
      const msg = err.response?.data?.message || 'Something went wrong';
      const fieldErrors = err.response?.data?.errors || {};
      if (Object.keys(fieldErrors).length > 0) setErrors(fieldErrors);
      else toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <AppLayout><Spinner fullPage /></AppLayout>;

  return (
    <AppLayout>
      <div className="page-header">
        <div>
          <h1 className="page-title">{isEdit ? 'Edit Expense' : 'Add Expense'}</h1>
          <p className="page-subtitle">
            {isEdit ? 'Update the details below' : 'Record a new expense'}
          </p>
        </div>
        <button className="btn btn--ghost" onClick={() => navigate(-1)}>
          ← Back
        </button>
      </div>

      <div className="form-card">
        <form onSubmit={handleSubmit} noValidate>
          {/* Title */}
          <div className="form-group">
            <label htmlFor="expense-title" className="form-label">
              Title <span className="required">*</span>
            </label>
            <input
              id="expense-title"
              type="text"
              name="title"
              className={`form-input ${errors.title ? 'form-input--error' : ''}`}
              placeholder="e.g. Lunch at restaurant"
              value={form.title}
              onChange={handleChange}
              maxLength={200}
              autoFocus
            />
            {errors.title && <p className="form-error">{errors.title}</p>}
            <p className="form-hint">{form.title.length}/200 characters</p>
          </div>

          {/* Amount */}
          <div className="form-group">
            <label htmlFor="expense-amount" className="form-label">
              Amount (₹) <span className="required">*</span>
            </label>
            <div className="input-prefix-wrapper">
              <span className="input-prefix">₹</span>
              <input
                id="expense-amount"
                type="number"
                name="amount"
                className={`form-input input-with-prefix ${errors.amount ? 'form-input--error' : ''}`}
                placeholder="0.00"
                value={form.amount}
                onChange={handleChange}
                min="0.01"
                max="9999999.99"
                step="0.01"
              />
            </div>
            {errors.amount && <p className="form-error">{errors.amount}</p>}
          </div>

          {/* Category */}
          <div className="form-group">
            <label className="form-label">
              Category <span className="required">*</span>
            </label>
            <div className="category-grid">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.value}
                  type="button"
                  id={`cat-${cat.value.toLowerCase()}`}
                  className={`category-option ${form.category === cat.value ? 'category-option--selected' : ''}`}
                  style={{ '--cat-color': cat.color }}
                  onClick={() => {
                    setForm((p) => ({ ...p, category: cat.value }));
                    if (errors.category) setErrors((p) => ({ ...p, category: '' }));
                  }}
                >
                  <span className="cat-emoji">{cat.emoji}</span>
                  <span className="cat-label">{cat.label}</span>
                </button>
              ))}
            </div>
            {errors.category && <p className="form-error">{errors.category}</p>}
          </div>

          {/* Date */}
          <div className="form-group">
            <label htmlFor="expense-date" className="form-label">
              Date <span className="required">*</span>
            </label>
            <input
              id="expense-date"
              type="date"
              name="expenseDate"
              className={`form-input ${errors.expenseDate ? 'form-input--error' : ''}`}
              value={form.expenseDate}
              onChange={handleChange}
              max={new Date().toISOString().split('T')[0]}
            />
            {errors.expenseDate && <p className="form-error">{errors.expenseDate}</p>}
          </div>

          {/* Submit */}
          <div className="form-actions">
            <button
              type="button"
              className="btn btn--ghost"
              onClick={() => navigate(-1)}
            >
              Cancel
            </button>
            <button
              id="expense-submit-btn"
              type="submit"
              className="btn btn--primary"
              disabled={submitting}
            >
              {submitting
                ? (isEdit ? '⏳ Updating…' : '⏳ Saving…')
                : (isEdit ? '✅ Update Expense' : '✅ Add Expense')}
            </button>
          </div>
        </form>
      </div>
    </AppLayout>
  );
}
