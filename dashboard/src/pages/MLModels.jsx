import ReactECharts from 'echarts-for-react'
import ChartCard from '../components/ChartCard'
import KPICard from '../components/KPICard'
import { base, axisStyle, baseTooltip, COLORS } from '../utils/echarts'

const MODEL_COLORS = {
  RandomForest: '#00d4ff',
  XGBoost: '#00ff88',
  LogisticRegression: '#a855f7',
  Ensemble: '#ff8c00',
}

export default function MLModels({ data }) {
  const { mlModels } = data
  const models = mlModels.models
  const names = Object.keys(models)
  const rocCurves = mlModels.rocCurves || {}

  const barOpt = base({
    tooltip: { ...baseTooltip, trigger: 'axis' },
    legend: { top: 8, right: 12, textStyle: { color: '#8098b8' }, itemWidth: 12 },
    xAxis: { ...axisStyle, type: 'category', data: names, axisLabel: { color: '#8098b8', fontSize: 10, rotate: 10 } },
    yAxis: { ...axisStyle, type: 'value', min: 0.5, max: 1.0, name: 'Score', nameTextStyle: { color: '#8098b8', fontSize: 11 } },
    grid: { left: 55, right: 20, top: 48, bottom: 50 },
    series: ['roc_auc', 'f1_attack', 'precision_attack', 'recall_attack'].map((metric, i) => ({
      name: { roc_auc: 'AUC', f1_attack: 'F1', precision_attack: 'Precision', recall_attack: 'Recall' }[metric],
      type: 'bar',
      data: names.map(n => models[n][metric]),
      barWidth: '16%',
      itemStyle: { color: COLORS[i], borderRadius: [4, 4, 0, 0] },
      label: { show: false },
    })),
  })

  const radarOpt = base({
    tooltip: baseTooltip,
    legend: { bottom: 8, textStyle: { color: '#8098b8' }, itemWidth: 12 },
    radar: {
      indicator: [
        { name: 'AUC', max: 1 },
        { name: 'F1', max: 1 },
        { name: 'Precision', max: 1 },
        { name: 'Recall', max: 1 },
        { name: 'Accuracy', max: 1 },
        { name: 'CV AUC', max: 1 },
      ],
      center: ['50%', '48%'],
      radius: '58%',
      axisLine: { lineStyle: { color: 'rgba(0,212,255,0.15)' } },
      splitLine: { lineStyle: { color: 'rgba(0,212,255,0.08)' } },
      splitArea: { show: false },
      nameGap: 8,
      axisName: { color: '#8098b8', fontSize: 11 },
    },
    series: [{
      type: 'radar',
      data: names.map((n, i) => ({
        name: n,
        value: [
          models[n].roc_auc,
          models[n].f1_attack,
          models[n].precision_attack,
          models[n].recall_attack,
          models[n].accuracy,
          models[n].cv_auc_mean || 0,
        ],
        lineStyle: { color: Object.values(MODEL_COLORS)[i], width: 2 },
        itemStyle: { color: Object.values(MODEL_COLORS)[i] },
        areaStyle: { color: Object.values(MODEL_COLORS)[i], opacity: 0.08 },
      })),
    }],
  })

  const rocOpt = base({
    tooltip: { ...baseTooltip, trigger: 'axis', formatter: (p) => `FPR: ${p[0].axisValue.toFixed(3)}<br/>${p.map(s => `${s.seriesName}: <b>${s.value[1].toFixed(3)}</b>`).join('<br/>')}` },
    legend: { top: 8, right: 12, textStyle: { color: '#8098b8' }, itemWidth: 12, itemHeight: 3 },
    xAxis: { ...axisStyle, type: 'value', name: 'False Positive Rate', nameLocation: 'center', nameGap: 32, nameTextStyle: { color: '#8098b8' }, min: 0, max: 1 },
    yAxis: { ...axisStyle, type: 'value', name: 'True Positive Rate', nameLocation: 'center', nameGap: 42, nameTextStyle: { color: '#8098b8' }, min: 0, max: 1 },
    grid: { left: 60, right: 20, top: 42, bottom: 55 },
    series: [
      ...names.filter(n => rocCurves[n]).map((n, i) => ({
        name: `${n} (${models[n].roc_auc})`,
        type: 'line',
        data: rocCurves[n].fpr.map((f, j) => [f, rocCurves[n].tpr[j]]),
        smooth: false,
        showSymbol: false,
        lineStyle: { color: Object.values(MODEL_COLORS)[i], width: 2.5 },
        itemStyle: { color: Object.values(MODEL_COLORS)[i] },
      })),
      {
        name: 'Random',
        type: 'line',
        data: [[0, 0], [1, 1]],
        lineStyle: { color: 'rgba(255,255,255,0.15)', type: 'dashed', width: 1.5 },
        showSymbol: false,
      },
    ],
  })

  const cvOpt = base({
    tooltip: { ...baseTooltip, trigger: 'axis' },
    legend: { top: 8, right: 12, textStyle: { color: '#8098b8' }, itemWidth: 12 },
    xAxis: { ...axisStyle, type: 'category', data: names, axisLabel: { color: '#8098b8', rotate: 10, fontSize: 10 } },
    yAxis: { ...axisStyle, type: 'value', min: 0.7, max: 1.0, name: 'AUC', nameTextStyle: { color: '#8098b8', fontSize: 11 } },
    grid: { left: 55, right: 20, top: 42, bottom: 50 },
    series: [
      {
        name: 'CV AUC Mean',
        type: 'bar',
        data: names.map((n, i) => ({
          value: models[n].cv_auc_mean,
          itemStyle: { color: Object.values(MODEL_COLORS)[i], borderRadius: [4, 4, 0, 0] },
        })),
        barWidth: '35%',
        label: { show: true, position: 'top', color: '#e2e8f0', fontSize: 10, formatter: (p) => p.value.toFixed(3) },
      },
      {
        name: 'Test AUC',
        type: 'scatter',
        data: names.map((n, i) => ({ value: [i, models[n].roc_auc], itemStyle: { color: '#ffffff' } })),
        symbolSize: 10,
        label: { show: false },
      },
    ],
  })

  const best = names.reduce((a, b) => models[a]?.roc_auc > models[b]?.roc_auc ? a : b, names[0])

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">ML Model Performance</h1>
          <p className="page-sub">Random Forest · XGBoost · Logistic Regression · Ensemble — 5-fold CV</p>
        </div>
        <div className="page-badge" style={{ borderColor: '#00ff88', color: '#00ff88' }}>
          Best: {best}
        </div>
      </div>

      <div className="kpi-grid">
        {names.map((n, i) => (
          <KPICard
            key={n}
            label={n}
            value={`AUC ${models[n].roc_auc}`}
            sub={`F1: ${models[n].f1_attack}  |  Acc: ${models[n].accuracy}`}
            color={Object.values(MODEL_COLORS)[i]}
            icon={n === best ? '★' : '○'}
          />
        ))}
      </div>

      <div className="chart-grid col-2">
        <ChartCard title="Model Comparison" subtitle="AUC · F1 · Precision · Recall" height={320}>
          <ReactECharts option={barOpt} style={{ height: '100%' }} />
        </ChartCard>
        <ChartCard title="ROC Curves" subtitle="True positive rate vs false positive rate" height={320}>
          <ReactECharts option={rocOpt} style={{ height: '100%' }} />
        </ChartCard>
      </div>

      <div className="chart-grid col-2">
        <ChartCard title="Radar — Multi-Metric Profile" subtitle="Comparing all 6 metrics simultaneously" height={340}>
          <ReactECharts option={radarOpt} style={{ height: '100%' }} />
        </ChartCard>
        <ChartCard title="Cross-Validation AUC" subtitle="5-fold CV mean vs test AUC (dots)" height={340}>
          <ReactECharts option={cvOpt} style={{ height: '100%' }} />
        </ChartCard>
      </div>

      <div className="metrics-table-wrap">
        <div className="section-label">Detailed Metrics</div>
        <table className="metrics-table">
          <thead>
            <tr>
              <th>Model</th>
              <th>Test AUC</th>
              <th>CV AUC</th>
              <th>CV Std</th>
              <th>Accuracy</th>
              <th>Precision</th>
              <th>Recall</th>
              <th>F1</th>
            </tr>
          </thead>
          <tbody>
            {names.map((n, i) => {
              const m = models[n]
              return (
                <tr key={n} className={n === best ? 'row-best' : ''}>
                  <td style={{ color: Object.values(MODEL_COLORS)[i], fontWeight: 600 }}>{n === best ? '★ ' : ''}{n}</td>
                  <td><span className="metric-pill">{m.roc_auc}</span></td>
                  <td>{m.cv_auc_mean ?? '—'}</td>
                  <td className="muted">{m.cv_auc_std != null ? `±${m.cv_auc_std}` : '—'}</td>
                  <td>{m.accuracy}</td>
                  <td>{m.precision_attack}</td>
                  <td>{m.recall_attack}</td>
                  <td><b style={{ color: '#00ff88' }}>{m.f1_attack}</b></td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
