/**
 * StatCard.jsx
 * ────────────
 * Displays a single statistic (totalAllTime, thisMonth, etc.)
 * from DashboardResponse.
 */
export default function StatCard({ icon, label, value, sub, accent }) {
  return (
    <div className="stat-card" style={{ '--card-accent': accent }}>
      <div className="stat-card-icon">{icon}</div>
      <div className="stat-card-body">
        <p className="stat-card-label">{label}</p>
        <p className="stat-card-value">{value}</p>
        {sub && <p className="stat-card-sub">{sub}</p>}
      </div>
    </div>
  );
}
