import ReactECharts from 'echarts-for-react'
import ChartCard from '../components/ChartCard'
import { base, axisStyle, baseTooltip } from '../utils/echarts'

export default function RiskAnalysis({ data }) {
  const { riskAnalysis, kpis } = data

  const scatterOpt = base({
    tooltip: {
      ...baseTooltip,
      trigger: 'item',
      formatter: (p) => `IP Rep: ${p.value[0].toFixed(3)}<br/>Risk Score: <b>${p.value[1]}</b>`,
    },
    legend: { top: 8, right: 12, textStyle: { color: '#8098b8' }, itemWidth: 12 },
    xAxis: { ...axisStyle, type: 'value', name: 'IP Reputation Score', nameLocation: 'center', nameGap: 32, nameTextStyle: { color: '#8098b8' }, min: 0, max: 1 },
    yAxis: { ...axisStyle, type: 'value', name: 'Risk Score', nameLocation: 'center', nameGap: 40, nameTextStyle: { color: '#8098b8' }, min: 0, max: 100 },
    grid: { left: 60, right: 20, top: 40, bottom: 55 },
    series: [
      {
        name: 'Normal',
        type: 'scatter',
        data: riskAnalysis.scatterData.normal,
        symbolSize: 4,
        itemStyle: { color: 'rgba(0,255,136,0.55)', borderWidth: 0 },
      },
      {
        name: 'Attack',
        type: 'scatter',
        data: riskAnalysis.scatterData.attack,
        symbolSize: 4,
        itemStyle: { color: 'rgba(255,68,68,0.55)', borderWidth: 0 },
      },
    ],
  })

  const { labels, data: heatData } = riskAnalysis.correlationMatrix
  const heatOpt = base({
    tooltip: {
      ...baseTooltip,
      trigger: 'item',
      formatter: (p) => `${labels[p.value[1]]} × ${labels[p.value[0]]}<br/><b>${p.value[2]}</b>`,
    },
    grid: { left: 110, right: 80, top: 20, bottom: 100 },
    xAxis: {
      type: 'category',
      data: labels,
      axisLabel: { color: '#8098b8', rotate: 35, fontSize: 10 },
      axisLine: { lineStyle: { color: 'rgba(0,212,255,0.1)' } },
      splitLine: { show: false },
    },
    yAxis: {
      type: 'category',
      data: labels,
      axisLabel: { color: '#8098b8', fontSize: 10 },
      axisLine: { lineStyle: { color: 'rgba(0,212,255,0.1)' } },
      splitLine: { show: false },
    },
    visualMap: {
      min: -1, max: 1,
      calculable: true,
      orient: 'horizontal',
      left: 'center',
      bottom: 10,
      textStyle: { color: '#8098b8', fontSize: 10 },
      inRange: { color: ['#ff4444', '#0b1527', '#00d4ff'] },
      itemWidth: 14,
      itemHeight: 100,
    },
    series: [{
      type: 'heatmap',
      data: heatData,
      label: { show: true, fontSize: 9, color: '#e2e8f0', formatter: (p) => p.value[2].toFixed(2) },
      emphasis: { itemStyle: { shadowBlur: 10, shadowColor: 'rgba(0,212,255,0.5)' } },
    }],
  })

  const encStats = riskAnalysis.encryptionStats.sort((a, b) => b.rate - a.rate)
  const encColors = { AES: '#00ff88', DES: '#fbbf24', None: '#ff4444' }
  const encOpt = base({
    tooltip: { ...baseTooltip, trigger: 'axis', formatter: (p) => `${p[0].name}<br/>Attack Rate: <b>${p[0].value}%</b>` },
    xAxis: { ...axisStyle, type: 'category', data: encStats.map(e => e.type) },
    yAxis: { ...axisStyle, type: 'value', name: 'Attack Rate %', nameTextStyle: { color: '#8098b8', fontSize: 11 }, max: 100 },
    grid: { left: 55, right: 20, top: 30, bottom: 40 },
    series: [{
      type: 'bar',
      data: encStats.map(e => ({
        value: e.rate,
        itemStyle: { color: encColors[e.type] || '#00d4ff', borderRadius: [6, 6, 0, 0] },
      })),
      barWidth: '40%',
      label: { show: true, position: 'top', color: '#e2e8f0', fontSize: 12, fontWeight: 600, formatter: '{c}%' },
    }],
  })

  const flData = riskAnalysis.riskByFailedLogins
  const flOpt = base({
    tooltip: {
      ...baseTooltip,
      trigger: 'axis',
      formatter: (params) => {
        const fl = params[0]?.axisValue
        const risk = params.find(p => p.seriesName === 'Avg Risk Score')
        const rate = params.find(p => p.seriesName === 'Attack Rate')
        return `Failed Logins: <b>${fl}</b><br/>
          ${risk ? `Avg Risk: <b>${risk.value}</b><br/>` : ''}
          ${rate ? `Attack Rate: <b>${rate.value}%</b>` : ''}`
      },
    },
    legend: { top: 8, right: 12, textStyle: { color: '#8098b8' } },
    xAxis: { ...axisStyle, type: 'category', name: 'Failed Logins', data: flData.map(d => d.failedLogins), nameTextStyle: { color: '#8098b8' } },
    yAxis: [
      { ...axisStyle, type: 'value', name: 'Avg Risk Score', nameTextStyle: { color: '#8098b8', fontSize: 11 }, min: 0, max: 80 },
      { ...axisStyle, type: 'value', name: 'Attack Rate %', nameTextStyle: { color: '#8098b8', fontSize: 11 }, min: 0, max: 100, splitLine: { show: false } },
    ],
    grid: { left: 60, right: 60, top: 42, bottom: 40 },
    series: [
      {
        name: 'Avg Risk Score',
        type: 'line',
        yAxisIndex: 0,
        data: flData.map(d => d.avgRisk),
        smooth: true,
        lineStyle: { color: '#00d4ff', width: 3 },
        itemStyle: { color: '#00d4ff' },
        areaStyle: { color: { type: 'linear', x: 0, y: 0, x2: 0, y2: 1, colorStops: [{ offset: 0, color: 'rgba(0,212,255,0.25)' }, { offset: 1, color: 'rgba(0,212,255,0)' }] } },
        symbol: 'circle', symbolSize: 7,
      },
      {
        name: 'Attack Rate',
        type: 'bar',
        yAxisIndex: 1,
        data: flData.map(d => d.attackRate),
        itemStyle: { color: 'rgba(255,68,68,0.55)', borderRadius: [4, 4, 0, 0] },
        barWidth: '35%',
      },
    ],
  })

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Risk Analysis</h1>
          <p className="page-sub">Feature correlations, encryption impact & composite risk scoring</p>
        </div>
        <div className="page-stat-chips">
          <span className="chip" style={{ '--c': '#ff4444' }}>Avg Risk {kpis.avgRiskScore}/100</span>
          <span className="chip" style={{ '--c': '#a855f7' }}>High/Critical {kpis.highCriticalPct}%</span>
          <span className="chip" style={{ '--c': '#fbbf24' }}>No Encrypt {kpis.noEncryptionPct}%</span>
        </div>
      </div>

      <div className="chart-grid col-2">
        <ChartCard title="IP Reputation vs Risk Score" subtitle="Attack sessions cluster at high risk / low reputation" height={340}>
          <ReactECharts option={scatterOpt} style={{ height: '100%' }} />
        </ChartCard>
        <ChartCard title="Feature Correlation Matrix" subtitle="Pearson correlation — all numeric features" height={340}>
          <ReactECharts option={heatOpt} style={{ height: '100%' }} />
        </ChartCard>
      </div>

      <div className="chart-grid col-2">
        <ChartCard title="Attack Rate by Encryption Type" subtitle="AES safest — None encryption is highest risk" height={280}>
          <ReactECharts option={encOpt} style={{ height: '100%' }} />
        </ChartCard>
        <ChartCard title="Failed Logins Impact" subtitle="Risk score & attack rate by number of failed logins" height={280}>
          <ReactECharts option={flOpt} style={{ height: '100%' }} />
        </ChartCard>
      </div>
    </div>
  )
}
