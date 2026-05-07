import { useState, useEffect } from 'react'
import Sidebar from './components/Sidebar'
import Overview from './pages/Overview'
import RiskAnalysis from './pages/RiskAnalysis'
import MLModels from './pages/MLModels'
import AnomalyDetection from './pages/AnomalyDetection'
import SessionInspector from './pages/SessionInspector'
import './App.css'

const PAGES = {
  overview: Overview,
  risk: RiskAnalysis,
  models: MLModels,
  anomaly: AnomalyDetection,
  sessions: SessionInspector,
}

function Loader() {
  return (
    <div className="loader-screen">
      <div className="loader-inner">
        <div className="loader-hex">⬡</div>
        <div className="loader-title">CyberRisk<span>AI</span></div>
        <div className="loader-bar"><div className="loader-bar-fill" /></div>
        <div className="loader-sub">Loading threat intelligence data...</div>
      </div>
    </div>
  )
}

export default function App() {
  const [page, setPage] = useState('overview')
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    fetch('/data/platform_data.json')
      .then(r => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`)
        return r.json()
      })
      .then(d => { setData(d); setLoading(false) })
      .catch(e => { setError(e.message); setLoading(false) })
  }, [])

  if (loading) return <Loader />

  if (error) return (
    <div className="loader-screen">
      <div className="loader-inner">
        <div style={{ fontSize: 40, color: '#ff4444' }}>⚠</div>
        <div className="loader-title" style={{ color: '#ff4444' }}>Data Error</div>
        <div className="loader-sub">{error}</div>
        <div className="loader-sub" style={{ marginTop: 12, opacity: 0.6 }}>
          Run: python src/export_data.py
        </div>
      </div>
    </div>
  )

  const PageComponent = PAGES[page]

  return (
    <div className="app">
      <Sidebar current={page} onNav={setPage} kpis={data.kpis} />
      <main className="main-content">
        <PageComponent data={data} />
      </main>
    </div>
  )
}
