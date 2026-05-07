const NAV = [
  { id: 'overview',  icon: '◈', label: 'Overview' },
  { id: 'risk',      icon: '◉', label: 'Risk Analysis' },
  { id: 'models',    icon: '⬡', label: 'ML Models' },
  { id: 'anomaly',   icon: '◎', label: 'Anomaly Detection' },
  { id: 'sessions',  icon: '▤', label: 'Session Inspector' },
]

export default function Sidebar({ current, onNav, kpis }) {
  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="brand-icon">⬡</div>
        <div>
          <div className="brand-title">CyberRisk<span>AI</span></div>
          <div className="brand-sub">Threat Intelligence</div>
        </div>
      </div>

      <div className="sidebar-divider" />

      <nav className="sidebar-nav">
        {NAV.map(n => (
          <button
            key={n.id}
            className={`nav-item ${current === n.id ? 'active' : ''}`}
            onClick={() => onNav(n.id)}
          >
            <span className="nav-icon">{n.icon}</span>
            <span className="nav-label">{n.label}</span>
            {current === n.id && <span className="nav-pip" />}
          </button>
        ))}
      </nav>

      <div className="sidebar-spacer" />

      {kpis && (
        <div className="sidebar-stats">
          <div className="sidebar-divider" />
          <div className="stat-row">
            <span className="stat-dot" style={{ background: '#ff4444' }} />
            <span className="stat-label">Attack Rate</span>
            <span className="stat-val">{kpis.attackRatePct}%</span>
          </div>
          <div className="stat-row">
            <span className="stat-dot" style={{ background: '#00ff88' }} />
            <span className="stat-label">Best AUC</span>
            <span className="stat-val">{kpis.bestModelAuc}</span>
          </div>
          <div className="stat-row">
            <span className="stat-dot" style={{ background: '#fbbf24' }} />
            <span className="stat-label">Avg Risk</span>
            <span className="stat-val">{kpis.avgRiskScore}</span>
          </div>
          <div className="sidebar-divider" style={{ marginTop: 12 }} />
          <div className="sidebar-footer">
            <span className="status-dot" />
            <span>Live · {kpis.totalSessions?.toLocaleString()} sessions</span>
          </div>
        </div>
      )}
    </aside>
  )
}
