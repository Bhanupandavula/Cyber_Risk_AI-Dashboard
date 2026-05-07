import { useState, useMemo } from 'react'
import ReactECharts from 'echarts-for-react'
import { base, baseTooltip, TIER_COLORS } from '../utils/echarts'

const TIERS = ['All', 'Low', 'Medium', 'High', 'Critical']
const PROTOS = ['All', 'TCP', 'UDP', 'ICMP']
const ATTACKS = ['All', 'Attack', 'Normal']

function SessionRadar({ session }) {
  const maxVals = { network_packet_size: 1285, login_attempts: 13, session_duration: 7200, ip_reputation_score: 1, failed_logins: 5, risk_score: 100 }
  const opt = base({
    tooltip: baseTooltip,
    radar: {
      indicator: [
        { name: 'Packet Size', max: 1 },
        { name: 'Login Attempts', max: 1 },
        { name: 'Session Duration', max: 1 },
        { name: 'IP Reputation', max: 1 },
        { name: 'Failed Logins', max: 1 },
        { name: 'Risk Score', max: 1 },
      ],
      center: ['50%', '50%'],
      radius: '65%',
      axisLine: { lineStyle: { color: 'rgba(0,212,255,0.15)' } },
      splitLine: { lineStyle: { color: 'rgba(0,212,255,0.08)' } },
      splitArea: { show: false },
      axisName: { color: '#8098b8', fontSize: 11 },
    },
    series: [{
      type: 'radar',
      data: [{
        name: session.session_id,
        value: [
          session.network_packet_size / maxVals.network_packet_size,
          session.login_attempts / maxVals.login_attempts,
          Math.min(session.session_duration / maxVals.session_duration, 1),
          session.ip_reputation_score / maxVals.ip_reputation_score,
          session.failed_logins / maxVals.failed_logins,
          session.risk_score / maxVals.risk_score,
        ],
        lineStyle: { color: TIER_COLORS[session.risk_tier] || '#00d4ff', width: 2 },
        itemStyle: { color: TIER_COLORS[session.risk_tier] || '#00d4ff' },
        areaStyle: { color: TIER_COLORS[session.risk_tier] || '#00d4ff', opacity: 0.12 },
      }],
    }],
  })
  return <ReactECharts option={opt} style={{ height: '100%' }} />
}

export default function SessionInspector({ data }) {
  const sessions = data.sessions
  const [search, setSearch] = useState('')
  const [tier, setTier] = useState('All')
  const [proto, setProto] = useState('All')
  const [attack, setAttack] = useState('All')
  const [selected, setSelected] = useState(null)
  const [page, setPage] = useState(0)
  const PER_PAGE = 15

  const filtered = useMemo(() => {
    let r = sessions
    if (search) r = r.filter(s => s.session_id?.toLowerCase().includes(search.toLowerCase()))
    if (tier !== 'All') r = r.filter(s => s.risk_tier === tier)
    if (proto !== 'All') r = r.filter(s => s.protocol_type === proto)
    if (attack === 'Attack') r = r.filter(s => s.attack_detected === 1)
    if (attack === 'Normal') r = r.filter(s => s.attack_detected === 0)
    return r
  }, [sessions, search, tier, proto, attack])

  const paged = filtered.slice(page * PER_PAGE, (page + 1) * PER_PAGE)
  const totalPages = Math.ceil(filtered.length / PER_PAGE)

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Session Inspector</h1>
          <p className="page-sub">Search, filter and profile individual network sessions</p>
        </div>
        <div className="page-stat-chips">
          <span className="chip" style={{ '--c': '#00d4ff' }}>{filtered.length.toLocaleString()} matching</span>
        </div>
      </div>

      <div className="filter-bar">
        <div className="search-wrap">
          <span className="search-icon">⌕</span>
          <input
            className="search-input"
            placeholder="Search session ID..."
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(0) }}
          />
        </div>
        {[['Risk Tier', TIERS, tier, v => { setTier(v); setPage(0) }],
          ['Protocol', PROTOS, proto, v => { setProto(v); setPage(0) }],
          ['Attack Status', ATTACKS, attack, v => { setAttack(v); setPage(0) }]
        ].map(([label, opts, val, setter]) => (
          <div key={label} className="filter-select-wrap">
            <label className="filter-label">{label}</label>
            <select className="filter-select" value={val} onChange={e => setter(e.target.value)}>
              {opts.map(o => <option key={o} value={o}>{o}</option>)}
            </select>
          </div>
        ))}
      </div>

      <div className="inspector-layout">
        <div className="table-section" style={{ flex: selected ? '0 0 60%' : '1' }}>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Session ID</th>
                  <th>Risk Score</th>
                  <th>Risk Tier</th>
                  <th>Protocol</th>
                  <th>Encryption</th>
                  <th>IP Reputation</th>
                  <th>Failed Logins</th>
                  <th>Unusual Time</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {paged.map((s, i) => (
                  <tr
                    key={i}
                    className={`clickable-row ${selected?.session_id === s.session_id ? 'row-selected' : ''}`}
                    onClick={() => setSelected(selected?.session_id === s.session_id ? null : s)}
                  >
                    <td className="mono">{s.session_id}</td>
                    <td>
                      <div className="risk-bar-wrap">
                        <div className="risk-bar-fill" style={{ width: `${s.risk_score}%`, background: TIER_COLORS[s.risk_tier] }} />
                        <span>{(+s.risk_score).toFixed(1)}</span>
                      </div>
                    </td>
                    <td><span className={`badge badge-tier-${s.risk_tier?.toLowerCase()}`}>{s.risk_tier}</span></td>
                    <td><span className="badge badge-gray">{s.protocol_type}</span></td>
                    <td>{s.encryption_used}</td>
                    <td className="mono">{(+s.ip_reputation_score).toFixed(3)}</td>
                    <td>{s.failed_logins}</td>
                    <td>{s.unusual_time_access ? <span className="badge badge-red">Yes</span> : <span className="muted">No</span>}</td>
                    <td><span className={`badge ${s.attack_detected ? 'badge-red' : 'badge-green'}`}>{s.attack_detected ? 'Attack' : 'Normal'}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="pagination">
            <button className="page-btn" disabled={page === 0} onClick={() => setPage(p => p - 1)}>← Prev</button>
            <span className="page-info">Page {page + 1} of {totalPages} · {filtered.length.toLocaleString()} sessions</span>
            <button className="page-btn" disabled={page >= totalPages - 1} onClick={() => setPage(p => p + 1)}>Next →</button>
          </div>
        </div>

        {selected && (
          <div className="session-detail">
            <div className="detail-header">
              <div>
                <div className="detail-id">{selected.session_id}</div>
                <span className={`badge ${selected.attack_detected ? 'badge-red' : 'badge-green'}`} style={{ marginTop: 6 }}>
                  {selected.attack_detected ? '⚠ ATTACK DETECTED' : '✓ Normal Session'}
                </span>
              </div>
              <button className="close-btn" onClick={() => setSelected(null)}>✕</button>
            </div>

            <div className="detail-radar">
              <SessionRadar session={selected} />
            </div>

            <div className="detail-grid">
              {[
                ['Risk Score', `${(+selected.risk_score).toFixed(1)}/100`],
                ['Risk Tier', selected.risk_tier],
                ['Protocol', selected.protocol_type],
                ['Encryption', selected.encryption_used],
                ['IP Reputation', (+selected.ip_reputation_score).toFixed(4)],
                ['Packet Size', selected.network_packet_size],
                ['Login Attempts', selected.login_attempts],
                ['Failed Logins', selected.failed_logins],
                ['Session Duration', `${(+selected.session_duration).toFixed(1)}s`],
                ['Browser', selected.browser_type],
                ['Unusual Time', selected.unusual_time_access ? 'Yes' : 'No'],
              ].map(([k, v]) => (
                <div key={k} className="detail-stat">
                  <div className="detail-stat-label">{k}</div>
                  <div className="detail-stat-val">{v}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
