export default function KPICard({ label, value, sub, color = '#00d4ff', icon, trend }) {
  return (
    <div className="kpi-card" style={{ '--kpi-color': color }}>
      <div className="kpi-top">
        <span className="kpi-icon">{icon}</span>
        {trend != null && (
          <span className={`kpi-trend ${trend >= 0 ? 'up' : 'down'}`}>
            {trend >= 0 ? '▲' : '▼'} {Math.abs(trend)}%
          </span>
        )}
      </div>
      <div className="kpi-value">{value}</div>
      <div className="kpi-label">{label}</div>
      {sub && <div className="kpi-sub">{sub}</div>}
      <div className="kpi-bar" />
    </div>
  )
}
