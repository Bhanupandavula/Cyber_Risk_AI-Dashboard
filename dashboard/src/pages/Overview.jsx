import ReactECharts from 'echarts-for-react'
import KPICard from '../components/KPICard'
import ChartCard from '../components/ChartCard'
import { base, axisStyle, baseTooltip, COLORS, TIER_COLORS } from '../utils/echarts'

export default function Overview({ data }) {
  const { kpis, overview } = data

  const gaugeOpt = base({
    series: [{
      type: 'gauge',
      center: ['50%', '58%'],
      radius: '88%',
      min: 0, max: 100,
      splitNumber: 4,
      progress: { show: true, width: 14, itemStyle: { color: '#00d4ff' } },
      axisLine: {
        lineStyle: {
          width: 14,
          color: [[0.25, '#00ff88'], [0.5, '#fbbf24'], [0.75, '#ff8c00'], [1, '#ff4444']],
        },
      },
      splitLine: { length: 10, lineStyle: { color: 'rgba(0,212,255,0.2)', width: 2 } },
      axisTick: { show: false },
      axisLabel: { color: '#8098b8', fontSize: 10, distance: 18 },
      pointer: { width: 4, length: '55%', itemStyle: { color: '#00d4ff' } },
      anchor: { show: true, size: 10, itemStyle: { color: '#00d4ff', borderColor: '#0b1527', borderWidth: 3 } },
      title: { color: '#8098b8', fontSize: 12, offsetCenter: [0, '78%'] },
      detail: {
        valueAnimation: true,
        formatter: '{value}',
        color: '#e2e8f0',
        fontSize: 30,
        fontWeight: 600,
        offsetCenter: [0, '48%'],
      },
      data: [{ value: kpis.avgRiskScore, name: 'Avg Risk Score' }],
    }],
  })

  const donutOpt = base({
    tooltip: { ...baseTooltip, trigger: 'item', formatter: '{b}: {c} ({d}%)' },
    legend: { bottom: 10, textStyle: { color: '#8098b8' }, itemWidth: 12, itemHeight: 12 },
    series: [{
      type: 'pie',
      radius: ['48%', '72%'],
      center: ['50%', '46%'],
      data: [
        { name: 'Normal', value: overview.attackDistribution[0].value, itemStyle: { color: '#00ff88' } },
        { name: 'Attack', value: overview.attackDistribution[1].value, itemStyle: { color: '#ff4444' } },
      ],
      label: { show: false },
      emphasis: {
        itemStyle: { shadowBlur: 20, shadowColor: 'rgba(0,212,255,0.4)' },
        scale: true, scaleSize: 6,
      },
      itemStyle: { borderRadius: 6, borderColor: '#060c18', borderWidth: 3 },
    }],
  })

  const protoData = overview.protocolStats.sort((a, b) => b.rate - a.rate)
  const protoColors = { TCP: '#00d4ff', UDP: '#ff8c00', ICMP: '#ff4444' }
  const protoOpt = base({
    tooltip: { ...baseTooltip, trigger: 'axis', formatter: (p) => `${p[0].name}<br/>Attack Rate: <b>${p[0].value}%</b><br/>Sessions: ${protoData.find(x => x.protocol === p[0].name)?.total?.toLocaleString()}` },
    xAxis: { ...axisStyle, type: 'category', data: protoData.map(d => d.protocol) },
    yAxis: { ...axisStyle, type: 'value', name: 'Attack Rate %', nameTextStyle: { color: '#8098b8', fontSize: 11 }, max: 100 },
    grid: { left: 50, right: 20, top: 30, bottom: 40, containLabel: false },
    series: [{
      type: 'bar',
      data: protoData.map(d => ({
        value: d.rate,
        itemStyle: {
          color: protoColors[d.protocol] || '#00d4ff',
          borderRadius: [6, 6, 0, 0],
        },
      })),
      barWidth: '45%',
      label: { show: true, position: 'top', color: '#e2e8f0', fontSize: 12, fontWeight: 600, formatter: '{c}%' },
    }],
  })

  const tierOrder = ['Low', 'Medium', 'High', 'Critical']
  const tierOpt = base({
    tooltip: { ...baseTooltip, trigger: 'axis' },
    xAxis: { ...axisStyle, type: 'category', data: tierOrder },
    yAxis: { ...axisStyle, type: 'value', name: 'Sessions', nameTextStyle: { color: '#8098b8', fontSize: 11 } },
    grid: { left: 55, right: 20, top: 30, bottom: 40 },
    series: [{
      type: 'bar',
      data: tierOrder.map(t => ({
        value: overview.riskTierCounts.find(r => r.tier === t)?.count || 0,
        itemStyle: { color: TIER_COLORS[t], borderRadius: [6, 6, 0, 0] },
      })),
      barWidth: '45%',
      label: { show: true, position: 'top', color: '#e2e8f0', fontSize: 11, formatter: (p) => p.value.toLocaleString() },
    }],
  })

  const { bins, normal: normalHist, attack: attackHist } = overview.riskHistogram
  const histOpt = base({
    tooltip: { ...baseTooltip, trigger: 'axis' },
    legend: { top: 8, right: 12, textStyle: { color: '#8098b8' }, itemWidth: 12 },
    xAxis: { ...axisStyle, type: 'category', data: bins.map(b => b.toFixed(0)), axisLabel: { color: '#8098b8', fontSize: 10, interval: 7 } },
    yAxis: { ...axisStyle, type: 'value', name: 'Count', nameTextStyle: { color: '#8098b8', fontSize: 11 } },
    grid: { left: 55, right: 20, top: 42, bottom: 40 },
    series: [
      {
        name: 'Normal',
        type: 'bar',
        stack: 'hist',
        data: normalHist,
        itemStyle: { color: 'rgba(0,255,136,0.7)' },
        barCategoryGap: '0%',
      },
      {
        name: 'Attack',
        type: 'bar',
        stack: 'hist',
        data: attackHist,
        itemStyle: { color: 'rgba(255,68,68,0.7)' },
        barCategoryGap: '0%',
      },
    ],
  })

  const encOpt = base({
    tooltip: { ...baseTooltip, trigger: 'item', formatter: '{b}: {c} sessions ({d}%)' },
    legend: { bottom: 8, textStyle: { color: '#8098b8' }, itemWidth: 12 },
    series: [{
      type: 'pie',
      radius: ['40%', '68%'],
      center: ['50%', '44%'],
      data: overview.encryptionStats.map((e, i) => ({
        name: e.type,
        value: e.total,
        itemStyle: { color: e.type === 'AES' ? '#00ff88' : e.type === 'DES' ? '#fbbf24' : '#ff4444', borderRadius: 4, borderColor: '#060c18', borderWidth: 3 },
      })),
      label: { show: true, color: '#e2e8f0', fontSize: 11, formatter: '{b}\n{d}%' },
      emphasis: { scale: true, scaleSize: 5 },
    }],
  })

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Threat Overview</h1>
          <p className="page-sub">Real-time cyber risk intelligence across {kpis.totalSessions?.toLocaleString()} sessions</p>
        </div>
        <div className="page-badge">
          <span className="live-dot" /> LIVE
        </div>
      </div>

      <div className="kpi-grid">
        <KPICard label="Total Sessions" value={kpis.totalSessions?.toLocaleString()} icon="▤" color="#00d4ff" sub="All monitored" />
        <KPICard label="Attacks Detected" value={kpis.attackSessions?.toLocaleString()} icon="⚠" color="#ff4444" sub={`${kpis.attackRatePct}% of sessions`} />
        <KPICard label="Avg Risk Score" value={`${kpis.avgRiskScore}/100`} icon="◉" color="#ff8c00" sub="Composite score" />
        <KPICard label="High / Critical" value={`${kpis.highCriticalPct}%`} icon="▲" color="#a855f7" sub="Of all sessions" />
        <KPICard label="Best Model AUC" value={kpis.bestModelAuc} icon="⬡" color="#00ff88" sub={kpis.bestModel} />
      </div>

      <div className="chart-grid col-3">
        <ChartCard title="System Risk Level" subtitle="Composite avg risk score" height={260}>
          <ReactECharts option={gaugeOpt} style={{ height: '100%' }} />
        </ChartCard>
        <ChartCard title="Session Distribution" subtitle="Attack vs normal split" height={260}>
          <ReactECharts option={donutOpt} style={{ height: '100%' }} />
        </ChartCard>
        <ChartCard title="Attack Rate by Protocol" subtitle="% sessions flagged" height={260}>
          <ReactECharts option={protoOpt} style={{ height: '100%' }} />
        </ChartCard>
      </div>

      <div className="chart-grid col-3">
        <ChartCard title="Risk Score Distribution" subtitle="Normal vs attack sessions" height={280} style={{ gridColumn: 'span 2' }}>
          <ReactECharts option={histOpt} style={{ height: '100%' }} />
        </ChartCard>
        <ChartCard title="Encryption Coverage" subtitle="Session encryption type split" height={280}>
          <ReactECharts option={encOpt} style={{ height: '100%' }} />
        </ChartCard>
      </div>

      <div className="chart-grid col-1">
        <ChartCard title="Sessions by Risk Tier" subtitle="Low → Critical classification" height={250}>
          <ReactECharts option={tierOpt} style={{ height: '100%' }} />
        </ChartCard>
      </div>
    </div>
  )
}
