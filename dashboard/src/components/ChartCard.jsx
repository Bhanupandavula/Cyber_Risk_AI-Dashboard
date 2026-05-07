export default function ChartCard({ title, subtitle, children, height = 320, className = '', style = {} }) {
  return (
    <div className={`chart-card ${className}`} style={style}>
      <div className="chart-card-header">
        <div>
          <div className="chart-card-title">{title}</div>
          {subtitle && <div className="chart-card-sub">{subtitle}</div>}
        </div>
      </div>
      <div style={{ height }}>
        {children}
      </div>
    </div>
  )
}
