# AI-Powered Cyber Risk Intelligence & Threat Detection Platform

A full-stack cybersecurity analytics platform built on a 9,537-session network intrusion dataset. Combines supervised ML classification, unsupervised anomaly detection, and a composite risk scoring engine — surfaced through a React + Apache ECharts dashboard.

---

## Screenshots

> Dashboard runs at `http://localhost:3000` after setup.

| Page | What you see |
|---|---|
| Overview | System risk gauge, attack/normal split, protocol breakdown |
| Risk Analysis | IP reputation scatter, feature correlation heatmap, encryption impact |
| ML Models | ROC curves, radar comparison, cross-validation AUC |
| Anomaly Detection | Isolation Forest + LOF overlap, consensus anomaly drill-down |
| Session Inspector | Searchable/filterable table with per-session radar profile |

---

## Dataset

`Data/cybersecurity_intrusion_data.csv` — 9,537 network sessions, 11 features, binary attack label.

| Feature | Type | Description |
|---|---|---|
| `session_id` | string | Unique session identifier |
| `network_packet_size` | int | Packet size in bytes (64–1285) |
| `protocol_type` | category | TCP / UDP / ICMP |
| `login_attempts` | int | Total login attempts |
| `session_duration` | float | Session length in seconds |
| `encryption_used` | category | AES / DES / None (1,966 nulls → filled as "None") |
| `ip_reputation_score` | float | 0–1, higher = more trusted |
| `failed_logins` | int | Failed login count |
| `browser_type` | category | Chrome / Firefox / Edge / Safari / Unknown |
| `unusual_time_access` | binary | 1 = access outside normal hours |
| `attack_detected` | binary | **Target** — 1 = attack (44.7% positive rate) |

---

## Architecture

```
Risk Analysis/
├── Data/
│   └── cybersecurity_intrusion_data.csv
├── src/
│   ├── data_pipeline.py      # Load → clean → feature engineering
│   ├── risk_scorer.py        # Weighted composite risk score (0–100)
│   ├── ml_models.py          # RF + XGBoost + LR + Ensemble, 5-fold CV
│   ├── anomaly_detection.py  # Isolation Forest + LOF
│   ├── kpi_reports.py        # Matplotlib KPI charts → /reports
│   ├── export_data.py        # Export JSON → dashboard/public/data/
│   └── dashboard.py          # Legacy Streamlit dashboard
├── dashboard/                # React + Vite + ECharts frontend
│   ├── src/
│   │   ├── pages/            # Overview, RiskAnalysis, MLModels, Anomaly, Sessions
│   │   ├── components/       # Sidebar, KPICard, ChartCard
│   │   └── utils/echarts.js  # Shared chart theme constants
│   └── public/data/          # platform_data.json (git-ignored, generated)
├── models/                   # Saved .pkl files (git-ignored) + metrics JSON
├── reports/                  # Generated PNGs + KPI JSON
├── main.py                   # One-command full pipeline
└── requirements.txt
```

---

## Quickstart

### 1. Python environment

```bash
python -m venv .venv
# Windows
.venv\Scripts\activate
# macOS / Linux
source .venv/bin/activate

pip install -r requirements.txt
```

### 2. Run the full ML pipeline

```bash
python main.py
```

This runs all five stages in order:

| Stage | Output |
|---|---|
| Data pipeline | Cleaned + feature-engineered DataFrame |
| Risk scoring | `risk_score` (0–100) + `risk_tier` per session |
| ML training | 4 models saved to `models/`, metrics to `models/metrics_summary.json` |
| Anomaly detection | `reports/anomaly_results.parquet` |
| KPI reports | 7 PNG charts + `reports/kpis.json` |

To skip re-training (use saved models):
```bash
python main.py --skip-ml
```

### 3. Export data for the dashboard

```bash
python src/export_data.py
```

Writes `dashboard/public/data/platform_data.json` (~3 MB).

### 4. Launch the React dashboard

```bash
cd dashboard
npm install
npm run dev
```

Open **http://localhost:3000**

---

## ML Results

| Model | Test AUC | F1 (Attack) | CV AUC |
|---|---|---|---|
| **Random Forest** ★ | **0.876** | **0.854** | 0.891 ± 0.006 |
| XGBoost | 0.874 | 0.854 | 0.888 ± 0.008 |
| Ensemble (soft vote) | 0.873 | 0.852 | 0.889 ± 0.011 |
| Logistic Regression | 0.806 | 0.716 | 0.825 ± 0.011 |

---

## Risk Scoring

The composite risk score weights six independent signals:

| Signal | Weight | Logic |
|---|---|---|
| IP reputation | 25% | `1 - ip_reputation_score` |
| Failed login rate | 20% | `failed_logins / login_attempts` |
| Login attempts | 15% | Normalised to [0, 1] |
| Unusual time access | 15% | Binary flag |
| Encryption weakness | 15% | AES=0, DES=0.5, None=1 |
| Protocol risk | 10% | TCP=0.2, UDP=0.6, ICMP=1.0 |

Scores map to four tiers: **Low** (0–25) · **Medium** (25–50) · **High** (50–75) · **Critical** (75–100).

---

## Anomaly Detection

Two unsupervised detectors run independently (no labels used):

- **Isolation Forest** — tree-based path-length anomaly scoring
- **Local Outlier Factor** — density-based neighbourhood comparison

Sessions flagged by **both** are marked as *consensus anomalies* (4.4% of all sessions). Of those, the majority overlap with supervised attack labels, validating the approach.

---

## Re-running after changes

```bash
# Retrain models
python main.py

# Only re-export data (models already trained)
python src/export_data.py

# Rebuild dashboard
cd dashboard && npm run build
```

---

## Requirements

- Python 3.10+
- Node.js 18+
- See `requirements.txt` for pinned Python deps
- See `dashboard/package.json` for JS deps
