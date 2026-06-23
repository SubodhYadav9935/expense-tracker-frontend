import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
} from 'recharts';
import { expenseService } from '../services/expenseService';
import { useAuth } from '../context/AuthContext';
import StatCard from '../components/StatCard';
import CategoryBadge from '../components/CategoryBadge';
import Spinner from '../components/Spinner';
import AppLayout from '../layouts/AppLayout';
import { formatCurrency, formatDate, currentMonthLabel } from '../utils/formatters';
import { CATEGORIES, getCategoryColor } from '../utils/categoryHelpers';
import toast from 'react-hot-toast';

/**
 * DashboardPage.jsx
 * ─────────────────
 * Calls:
 *   GET /api/expenses/dashboard → DashboardResponse
 *   GET /api/expenses?page=0&size=5 → recent expenses
 */
export default function DashboardPage() {
  const { user } = useAuth();
  const [dashboard, setDashboard] = useState(null);
  const [recentExpenses, setRecentExpenses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [dashRes, expRes] = await Promise.all([
          expenseService.getDashboard(),
          expenseService.getAllExpenses({ page: 0, size: 5 }),
        ]);
        setDashboard(dashRes.data);
        setRecentExpenses(expRes.data?.content || []);
      } catch (err) {
        toast.error('Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  // Build chart data from categoryBreakdown map
  const pieData = dashboard?.categoryBreakdown
    ? Object.entries(dashboard.categoryBreakdown).map(([name, value]) => ({
        name,
        value: parseFloat(value),
      }))
    : [];

  const barData = CATEGORIES.map((cat) => ({
    name: cat.label,
    amount: parseFloat(dashboard?.categoryBreakdown?.[cat.value] || 0),
    fill: cat.color,
  }));

  if (loading) return <AppLayout><Spinner fullPage /></AppLayout>;

  return (
    <AppLayout>
      <div className="page-header">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="page-subtitle">Overview for {currentMonthLabel()}</p>
        </div>
        <Link to="/expenses/new" className="btn btn--primary" id="dashboard-add-btn">
          + Add Expense
        </Link>
      </div>

      {/* ── Stat Cards ──────────────────────────────── */}
      <div className="stat-grid">
        <StatCard
          icon="💰"
          label="Total Spent (All Time)"
          value={formatCurrency(dashboard?.totalAllTime)}
          accent="#6366f1"
        />
        <StatCard
          icon="📅"
          label={`This Month`}
          value={formatCurrency(dashboard?.totalThisMonth)}
          sub={`${dashboard?.thisMonthExpenseCount} transactions`}
          accent="#10b981"
        />
        <StatCard
          icon="📊"
          label="Total Expenses"
          value={dashboard?.totalExpenseCount ?? 0}
          sub="all time"
          accent="#f59e0b"
        />
        <StatCard
          icon="🏆"
          label="Top Category"
          value={dashboard?.topCategory || '—'}
          sub={dashboard?.topCategoryAmount ? formatCurrency(dashboard.topCategoryAmount) : ''}
          accent="#ef4444"
        />
      </div>

      {/* ── Charts Row ──────────────────────────────── */}
      {pieData.length > 0 && (
        <div className="charts-row">
          {/* Pie Chart */}
          <div className="chart-card">
            <h3 className="chart-title">Spending by Category</h3>
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {pieData.map((entry) => (
                    <Cell key={entry.name} fill={getCategoryColor(entry.name)} />
                  ))}
                </Pie>
                <Tooltip formatter={(v) => formatCurrency(v)} />
                <Legend
                  formatter={(value) =>
                    CATEGORIES.find((c) => c.value === value)?.label || value
                  }
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* Bar Chart */}
          <div className="chart-card">
            <h3 className="chart-title">Category Comparison</h3>
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={barData} margin={{ top: 5, right: 10, left: 10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.07)" />
                <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 11 }} />
                <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} tickFormatter={(v) => `₹${v}`} />
                <Tooltip formatter={(v) => formatCurrency(v)} />
                <Bar dataKey="amount" radius={[4, 4, 0, 0]}>
                  {barData.map((entry, idx) => (
                    <Cell key={idx} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* ── Recent Expenses ─────────────────────────── */}
      <div className="section-card">
        <div className="section-card-header">
          <h3 className="section-card-title">Recent Expenses</h3>
          <Link to="/expenses" className="section-card-link">View all →</Link>
        </div>
        {recentExpenses.length === 0 ? (
          <div className="empty-state">
            <p className="empty-state-icon">💸</p>
            <p>No expenses yet.</p>
            <Link to="/expenses/new" className="btn btn--primary btn--sm">Add your first expense</Link>
          </div>
        ) : (
          <div className="expense-list">
            {recentExpenses.map((exp) => (
              <div key={exp.id} className="expense-list-item">
                <CategoryBadge category={exp.category} />
                <div className="expense-list-info">
                  <span className="expense-list-title">{exp.title}</span>
                  <span className="expense-list-date">{formatDate(exp.expenseDate)}</span>
                </div>
                <span className="expense-list-amount">{formatCurrency(exp.amount)}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
