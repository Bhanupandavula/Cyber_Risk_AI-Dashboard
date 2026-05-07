import ReactECharts from 'echarts-for-react'
import ChartCard from '../components/ChartCard'
import KPICard from '../components/KPICard'
import { base, axisStyle, baseTooltip } from '../utils/echarts'

export default function AnomalyDetection({ data }) {
  const { anomaly, kpis } = data
  const { summary, anomalyScatter, topAnomalies } = anomaly

  const vennOpt = base({
    tooltip: { ...baseTooltip, trigger: 'item', formatter: '{b}: {c} sessions ({d}%)' },
    legend: { bottom: 8, textStyle: { color: '#8098b8' }, itemWidth: 12 },
    series: [{
      type: 'pie',
      radius: ['38%', '66%'],
      center: ['50%', '44%'],
      data: [
        { name: 'Isolation Forest Only', value: summary.isoOnly, itemStyle: { color: '#00d4ff', borderRadius: 4, borderColor: '#060c18', borderWidth: 3 } },
        { name: 'LOF Only', value: summary.lofOnly, itemStyle: { color: '#a855f7', borderRadius: 4, borderColor: '#060c18', borderWidth: 3 } },
        { name: 'Consensus (Both)', value: summary.consensusAnomalies, itemStyle: { color: '#ff4444', borderRadius: 4, borderColor: '#060c18', borderWidth: 3 } },
        { name: 'Normal Sessions', value: summary.neither, itemStyle: { color: 'rgba(0,255,136,0.3)', borderRadius: 4, borderColor: '#060c18', borderWidth: 3 } },
      ],
      label: { show: true, color: '#e2e8f0', fontSize: 10, formatter: '{b}\n{d}%' },
      emphasis: { scale: true, scaleSize: 5, itemStyle: { shadowBlur: 20, shadowColor: 'rgba(0,212,255,0.4)' } },
    }],
  })

  const normalScatter = anomalyScatter.filter(d => !d.consensus)
  const anomScatter = anomalyScatter.filter(d => d.consensus)
  const scatterOpt = base({
    tooltip: {
      ...baseTooltip,
      trigger: 'item',
      formatter: (p) => `IF Score: ${p.value[0].toFixed(3)}<br/>LOF Score: ${p.value[1].toFixed(3)}<br/>Risk: ${p.value[2]}<br/>Attack: ${p.value[3] ? 'Yes' : 'No'}`,
    },
    legend: { top: 8, right: 12, textStyle: { color: '#8098b8' }, itemWidth: 12 },
    xAxis: { ...axisStyle, type: 'value', name: 'Isolation Forest Score', nameLocation: 'center', nameGap: 32, nameTextStyle: { color: '#8098b8' } },
    yAxis: { ...axisStyle, type: 'value', name: 'LOF Score', nameLocation: 'center', nameGap: 42, nameTextStyle: { color: '#8098b8' } },
    grid: { left: 60, right: 20, top: 40, bottom: 55 },
    series: [
      {
        name: 'Normal',
        type: 'scatter',
        data: normalScatter.map(d => [d.isoScore, d.lofScore, d.riskScore, d.attack]),
        symbolSize: 4,
        itemStyle: { color: 'rgba(0,212,255,0.35)' },
      },
      {
        name: 'Consensus Anomaly',
        type: 'scatter',
        data: anomScatter.map(d => [d.isoScore, d.lofScore, d.riskScore, d.attack]),
        symbolSize: 7,
        itemStyle: { color: 'rgba(255,68,68,0.7)' },
      },
    ],
  })

  const captureData = [
    { name: 'Consensus Anomalies', value: summary.consensusAnomalies },
    { name: 'Attacks in Consensus', value: summary.attacksInConsensus },
    { name: 'Normal in Consensus', value: summary.consensusAnomalies - summary.attacksInConsensus },
  ]
  const captureOpt = base({
    tooltip: { ...baseTooltip, trigger: 'axis' },
    xAxis: { ...axisStyle, type: 'category', data: captureData.map(d => d.name), axisLabel: { color: '#8098b8', fontSize: 10, width: 80, overflow: 'break' } },
    yAxis: { ...axisStyle, type: 'value', nameTextStyle: { color: '#8098b8', fontSize: 11 } },
    grid: { left: 55, right: 20, top: 20, bottom: 80 },
    series: [{
      type: 'bar',
      data: captureData.map((d, i) => ({
        value: d.value,
        itemStyle: {
          color: i === 0 ? '#00d4ff' : i === 1 ? '#ff4444' : '#fbbf24',
          borderRadius: [6, 6, 0, 0],
        },
      })),
      barWidth: '40%',
      label: { show: true, position: 'top', color: '#e2e8f0', fontSize: 12, fontWeight: 600, formatter: (p) => p.value.toLocaleString() },
    }],
  })

  const riskByAnomaly = [
    { category: 'Normal Session', value: anomalyScatter.filter(d => !d.consensus).reduce((s, d) => s + d.riskScore, 0) / (anomalyScatter.filter(d => !d.consensus).length || 1) },
    { category: 'Consensus Anomaly', value: anomalyScatter.filter(d => d.consensus).reduce((s, d) => s + d.riskScore, 0) / (anomalyScatter.filter(d => d.consensus).length || 1) },
  ]
  const riskCompOpt = base({
    tooltip: { ...baseTooltip, trigger: 'axis' },
    xAxis: { ...axisStyle, type: 'category', data: riskByAnomaly.map(d => d.category), axisLabel: { color: '#8098b8', fontSize: 11 } },
    yAxis: { ...axisStyle, type: 'value', name: 'Avg Risk Score', nameTextStyle: { color: '#8098b8', fontSize: 11 }, max: 100 },
    grid: { left: 60, right: 20, top: 30, bottom: 50 },
    series: [{
      type: 'bar',
      data: riskByAnomaly.map((d, i) => ({
        value: +d.value.toFixed(2),
        itemStyle: { color: i === 0 ? 'rgba(0,212,255,0.6)' : 'rgba(255,68,68,0.8)', borderRadius: [6, 6, 0, 0] },
      })),
      barWidth: '35%',
      label: { show: true, position: 'top', color: '#e2e8f0', fontSize: 14, fontWeight: 600, formatter: (p) => p.value },
    }],
  })

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Anomaly Detection</h1>
          <p className="page-sub">Isolation Forest + Local Outlier Factor — unsupervised, label-independent</p>
        </div>
        <div className="page-stat-chips">
          <span className="chip" style={{ '--c': '#00d4ff' }}>IF: {summary.isoAnomalies?.toLocaleString()}</span>
          <span className="chip" style={{ '--c': '#a855f7' }}>LOF: {summary.lofAnomalies?.toLocaleString()}</span>
          <span className="chip" style={{ '--c': '#ff4444' }}>Consensus: {summary.consensusAnomalies?.toLocaleString()}</span>
        </div>
      </div>

      <div className="kpi-grid">
        <KPICard label="Isolation Forest" value={summary.isoAnomalies?.toLocaleString()} icon="◎" color="#00d4ff" sub="Flagged anomalies" />
        <KPICard label="LOF Anomalies" value={summary.lofAnomalies?.toLocaleString()} icon="◉" color="#a855f7" sub="Flagged anomalies" />
        <KPICard label="Consensus Anomalies" value={summary.consensusAnomalies?.toLocaleString()} icon="⚠" color="#ff4444" sub="Flagged by both" />
        <KPICard label="Attacks in Consensus" value={summary.attacksInConsensus?.toLocaleString()} icon="★" color="#ff8c00" sub={`${((summary.attacksInConsensus / summary.consensusAnomalies) * 100).toFixed(1)}% of consensus`} />
      </div>

      <div className="chart-grid col-2">
        <ChartCard title="Anomaly Overlap Analysis" subtitle="Which sessions are flagged by each method" height={320}>
          <ReactECharts option={vennOpt} style={{ height: '100%' }} />
        </ChartCard>
        <ChartCard title="Anomaly Score Space" subtitle="IF score vs LOF score — red = consensus anomaly" height={320}>
          <ReactECharts option={scatterOpt} style={{ height: '100%' }} />
        </ChartCard>
      </div>

      <div className="chart-grid col-2">
        <ChartCard title="Attack Capture Analysis" subtitle="How many real attacks are in the consensus set?" height={270}>
          <ReactECharts option={captureOpt} style={{ height: '100%' }} />
        </ChartCard>
        <ChartCard title="Risk Score: Normal vs Anomalous" subtitle="Anomalous sessions carry significantly higher risk" height={270}>
          <ReactECharts option={riskCompOpt} style={{ height: '100%' }} />
        </ChartCard>
      </div>

      <div className="table-section">
        <div className="section-label">Top 20 Most Anomalous Sessions</div>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Session ID</th>
                <th>IF Score</th>
                <th>LOF Score</th>
                <th>Consensus</th>
                <th>Risk Score</th>
                <th>Risk Tier</th>
                <th>Protocol</th>
                <th>Encryption</th>
                <th>Attack</th>
              </tr>
            </thead>
            <tbody>
              {topAnomalies.slice(0, 20).map((row, i) => (
                <tr key={i}>
                  <td className="mono">{row.session_id}</td>
                  <td className="mono">{(+row.iso_anomaly_score).toFixed(4)}</td>
                  <td className="mono">{(+row.lof_anomaly_score).toFixed(4)}</td>
                  <td><span className={`badge ${row.consensus_anomaly ? 'badge-red' : 'badge-gray'}`}>{row.consensus_anomaly ? 'Yes' : 'No'}</span></td>
                  <td>{(+row.risk_score).toFixed(1)}</td>
                  <td><span className={`badge badge-tier-${row.risk_tier?.toLowerCase()}`}>{row.risk_tier}</span></td>
                  <td>{row.protocol_type}</td>
                  <td>{row.encryption_used}</td>
                  <td><span className={`badge ${row.attack_detected ? 'badge-red' : 'badge-green'}`}>{row.attack_detected ? 'Attack' : 'Normal'}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
