"""
Generates the project presentation script as a Word document.
Run: python src/make_script_doc.py
"""

from pathlib import Path
from docx import Document
from docx.shared import Pt, RGBColor, Inches, Cm
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.style import WD_STYLE_TYPE
from docx.oxml.ns import qn
from docx.oxml import OxmlElement
import copy

OUT = Path(__file__).parent.parent / "Project Script" / "CyberRisk_AI_Dashboard_Project_Script.docx"


# ── Helpers ───────────────────────────────────────────────────────────────────

def set_font(run, name="Calibri", size=11, bold=False, color=None, italic=False):
    run.font.name = name
    run.font.size = Pt(size)
    run.font.bold = bold
    run.font.italic = italic
    if color:
        run.font.color.rgb = RGBColor(*color)


def heading(doc, text, level=1):
    colors = {
        1: (31, 78, 121),   # dark blue
        2: (0, 112, 192),   # medium blue
        3: (68, 114, 196),  # light blue
    }
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(16 if level == 1 else 10)
    p.paragraph_format.space_after  = Pt(4)
    run = p.add_run(text)
    set_font(run, size=16 if level == 1 else 13 if level == 2 else 12,
             bold=True, color=colors.get(level, (0, 0, 0)))
    return p


def body(doc, text, indent=False, space_after=4):
    p = doc.add_paragraph()
    p.paragraph_format.space_after = Pt(space_after)
    if indent:
        p.paragraph_format.left_indent = Inches(0.3)
    run = p.add_run(text)
    set_font(run, size=11, color=(50, 50, 50))
    return p


def bullet(doc, text, bold_part=None, color=(0, 112, 192)):
    p = doc.add_paragraph(style="List Bullet")
    p.paragraph_format.space_after = Pt(3)
    p.paragraph_format.left_indent = Inches(0.3)
    if bold_part and text.startswith(bold_part):
        r1 = p.add_run(bold_part)
        set_font(r1, bold=True, color=color)
        r2 = p.add_run(text[len(bold_part):])
        set_font(r2, color=(50, 50, 50))
    else:
        run = p.add_run(text)
        set_font(run, color=(50, 50, 50))
    return p


def label_value(doc, label, value):
    p = doc.add_paragraph()
    p.paragraph_format.space_after = Pt(3)
    p.paragraph_format.left_indent = Inches(0.3)
    r1 = p.add_run(f"{label}: ")
    set_font(r1, bold=True, color=(31, 78, 121))
    r2 = p.add_run(value)
    set_font(r2, color=(50, 50, 50))


def divider(doc):
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(6)
    p.paragraph_format.space_after  = Pt(6)
    run = p.add_run("─" * 80)
    set_font(run, size=8, color=(180, 180, 180))


def tip_box(doc, text):
    p = doc.add_paragraph()
    p.paragraph_format.left_indent  = Inches(0.2)
    p.paragraph_format.right_indent = Inches(0.2)
    p.paragraph_format.space_after  = Pt(8)
    r1 = p.add_run("💡 TIP:  ")
    set_font(r1, bold=True, color=(0, 112, 192), size=10)
    r2 = p.add_run(text)
    set_font(r2, italic=True, color=(80, 80, 80), size=10)


# ── Build document ────────────────────────────────────────────────────────────

def build():
    doc = Document()

    # Page margins
    for section in doc.sections:
        section.top_margin    = Cm(2.0)
        section.bottom_margin = Cm(2.0)
        section.left_margin   = Cm(2.5)
        section.right_margin  = Cm(2.5)

    # ── Cover ──────────────────────────────────────────────────────────────────
    t = doc.add_paragraph()
    t.alignment = WD_ALIGN_PARAGRAPH.CENTER
    t.paragraph_format.space_before = Pt(20)
    r = t.add_run("AI-Powered Cyber Risk Intelligence\n& Threat Detection Platform")
    set_font(r, size=22, bold=True, color=(31, 78, 121))

    t2 = doc.add_paragraph()
    t2.alignment = WD_ALIGN_PARAGRAPH.CENTER
    r2 = t2.add_run("Project Presentation Script  ·  Talking Points & Technical Reference")
    set_font(r2, size=12, italic=True, color=(120, 120, 120))

    doc.add_paragraph()
    divider(doc)
    doc.add_paragraph()

    # ── PART 1 ─────────────────────────────────────────────────────────────────
    heading(doc, "PART 1 — Elevator Pitch  (30 seconds)", 1)
    body(doc, 'Say this when someone asks "what is your project?" casually:', space_after=6)

    p = doc.add_paragraph()
    p.paragraph_format.left_indent  = Inches(0.3)
    p.paragraph_format.right_indent = Inches(0.3)
    p.paragraph_format.space_after  = Pt(8)
    r = p.add_run(
        '"I built an end-to-end cyber threat detection platform using Python and React. '
        'It takes raw network session data, runs it through machine learning classifiers '
        'to detect attacks, scores each session with a composite risk formula, and flags '
        'unusual behaviour using unsupervised anomaly detection — all surfaced on a live '
        'interactive dashboard built with Apache ECharts."'
    )
    set_font(r, italic=True, color=(31, 78, 121), size=11)

    tip_box(doc, "Pause after this. Let them ask a follow-up. Don't dump everything at once.")

    divider(doc)

    # ── PART 2 ─────────────────────────────────────────────────────────────────
    heading(doc, "PART 2 — Dataset & Problem Statement", 1)
    body(doc, "What the data is and why it matters:")

    bullet(doc, "Dataset:  cybersecurity_intrusion_data.csv — 9,537 network sessions, 11 features", "Dataset: ")
    bullet(doc, "Target variable:  attack_detected — binary label, 1 = attack, 0 = normal", "Target variable: ")
    bullet(doc, "Attack rate:  44.7% — nearly balanced, so standard accuracy is not a reliable metric", "Attack rate: ")
    bullet(doc, "Key features:  network_packet_size, protocol_type (TCP/UDP/ICMP), login_attempts, "
                "session_duration, encryption_used (AES/DES/None), ip_reputation_score, "
                "failed_logins, browser_type, unusual_time_access", "Key features: ")
    bullet(doc, "One data quality issue:  encryption_used had 1,966 null values — filled as 'None' "
                "(meaning no encryption detected)", "One data quality issue: ")

    doc.add_paragraph()
    body(doc, "Why this problem matters:")
    bullet(doc, "Manual review of thousands of sessions per day is not feasible for any SOC team")
    bullet(doc, "Early automated risk scoring lets analysts prioritise where to look")
    bullet(doc, "Unsupervised anomaly detection catches threats that supervised models miss")

    tip_box(doc, "If asked why 44.7% — explain that balanced datasets are actually good for training "
                 "because you don't need aggressive resampling techniques like SMOTE.")

    divider(doc)

    # ── PART 3 ─────────────────────────────────────────────────────────────────
    heading(doc, "PART 3 — Data Pipeline", 1)

    heading(doc, "3a. Libraries Used", 2)
    label_value(doc, "pandas", "read_csv(), fillna(), groupby(), value_counts(), merge()")
    label_value(doc, "numpy",  "histogram(), linspace(), clip(), array operations")
    label_value(doc, "pathlib", "Path() — for OS-independent file paths")

    doc.add_paragraph()
    heading(doc, "3b. Steps in the Pipeline  (src/data_pipeline.py)", 2)
    bullet(doc, "Load:  pd.read_csv() reads the raw CSV into a DataFrame")
    bullet(doc, "Clean:  fillna('None') handles missing encryption_used values")
    bullet(doc, "Encode:  map() converts categorical risk levels to numeric "
                "(e.g. ICMP=3, UDP=2, TCP=1 for protocol_risk)")
    bullet(doc, "Feature engineering:  three new derived columns created —")

    p = doc.add_paragraph()
    p.paragraph_format.left_indent = Inches(0.6)
    p.paragraph_format.space_after = Pt(3)
    r = p.add_run("login_failure_rate = failed_logins / login_attempts.clip(lower=1)")
    set_font(r, name="Courier New", size=10, color=(192, 0, 0))

    p = doc.add_paragraph()
    p.paragraph_format.left_indent = Inches(0.6)
    p.paragraph_format.space_after = Pt(3)
    r = p.add_run("packets_per_second = network_packet_size / session_duration.clip(lower=0.1)")
    set_font(r, name="Courier New", size=10, color=(192, 0, 0))

    p = doc.add_paragraph()
    p.paragraph_format.left_indent = Inches(0.6)
    p.paragraph_format.space_after = Pt(8)
    r = p.add_run("ip_risk_inverted = 1 - ip_reputation_score")
    set_font(r, name="Courier New", size=10, color=(192, 0, 0))

    bullet(doc, "One-hot encoding:  pd.get_dummies() on protocol_type, encryption_used, browser_type")
    bullet(doc, "Final feature matrix:  12 numeric columns fed into ML models")

    tip_box(doc, "If asked why clip(lower=1) — prevents division by zero when login_attempts is 0.")

    divider(doc)

    # ── PART 4 ─────────────────────────────────────────────────────────────────
    heading(doc, "PART 4 — Cyber Risk Scoring Engine  (src/risk_scorer.py)", 1)
    body(doc, "The risk scorer runs independently of any ML model — pure domain logic.")

    heading(doc, "4a. The Formula", 2)
    body(doc, "Six signals combined into a single 0–100 score:")

    weights = [
        ("IP reputation risk",    "25%", "1 − ip_reputation_score   →   higher score = more suspicious"),
        ("Failed login rate",     "20%", "failed_logins ÷ login_attempts"),
        ("Login attempts",        "15%", "Normalised to [0, 1] across dataset"),
        ("Unusual time access",   "15%", "Binary flag — penalises off-hours sessions"),
        ("Encryption weakness",   "15%", "AES=0.0,  DES=0.5,  None=1.0"),
        ("Protocol risk",         "10%", "TCP=0.2,  UDP=0.6,  ICMP=1.0"),
    ]
    for signal, weight, logic in weights:
        p = doc.add_paragraph()
        p.paragraph_format.left_indent = Inches(0.3)
        p.paragraph_format.space_after = Pt(3)
        r1 = p.add_run(f"{weight}  —  {signal}:  ")
        set_font(r1, bold=True, color=(31, 78, 121))
        r2 = p.add_run(logic)
        set_font(r2, color=(50, 50, 50))

    doc.add_paragraph()
    heading(doc, "4b. Risk Tiers", 2)
    tiers = [
        ("Low",      "0–25",   "688 sessions  (7.2%)"),
        ("Medium",   "25–50",  "6,667 sessions  (69.9%)"),
        ("High",     "50–75",  "1,946 sessions  (20.4%)"),
        ("Critical", "75–100", "236 sessions  (2.5%)"),
    ]
    for tier, rng, count in tiers:
        p = doc.add_paragraph()
        p.paragraph_format.left_indent = Inches(0.3)
        p.paragraph_format.space_after = Pt(3)
        r1 = p.add_run(f"{tier}  ({rng}):  ")
        set_font(r1, bold=True, color=(31, 78, 121))
        r2 = p.add_run(count)
        set_font(r2, color=(50, 50, 50))

    doc.add_paragraph()
    body(doc, "Key function:  pd.cut() assigns each score to a tier using bins=[0,25,50,75,100]")

    tip_box(doc, "If asked why IP reputation gets the highest weight — it's the single strongest "
                 "external signal. A low reputation score strongly predicts malicious intent "
                 "regardless of session behaviour.")

    divider(doc)

    # ── PART 5 ─────────────────────────────────────────────────────────────────
    heading(doc, "PART 5 — Machine Learning Models  (src/ml_models.py)", 1)

    heading(doc, "5a. Models Trained", 2)
    models = [
        ("Random Forest",       "sklearn.ensemble.RandomForestClassifier",   "200 trees, max_depth=12, class_weight='balanced'"),
        ("XGBoost",             "xgboost.XGBClassifier",                     "200 estimators, lr=0.05, subsample=0.8"),
        ("Logistic Regression", "sklearn.linear_model.LogisticRegression",   "C=1.0, class_weight='balanced', max_iter=1000"),
        ("Ensemble",            "sklearn.ensemble.VotingClassifier",         "Soft voting across all three models"),
    ]
    for name, cls, params in models:
        p = doc.add_paragraph()
        p.paragraph_format.left_indent = Inches(0.3)
        p.paragraph_format.space_after = Pt(3)
        r1 = p.add_run(f"{name}  ")
        set_font(r1, bold=True, color=(31, 78, 121))
        r2 = p.add_run(f"({cls})")
        set_font(r2, name="Courier New", size=10, color=(192, 0, 0))
        r3 = p.add_run(f"\n      {params}")
        set_font(r3, color=(80, 80, 80), size=10)

    doc.add_paragraph()
    heading(doc, "5b. Key sklearn / XGBoost Functions Used", 2)
    funcs = [
        ("train_test_split()",     "80/20 split, stratify=y ensures same attack ratio in both sets"),
        ("StratifiedKFold(n=5)",   "5-fold cross-validation preserving class distribution"),
        ("cross_val_score()",      "Scores each fold with ROC-AUC, returns mean ± std"),
        ("predict_proba()",        "Returns soft probabilities for AUC computation"),
        ("roc_auc_score()",        "Primary metric — measures ranking quality, not just accuracy"),
        ("classification_report()","Gives precision, recall, F1 per class"),
        ("confusion_matrix()",     "Shows false positives and false negatives"),
        ("average_precision_score()","Area under precision-recall curve"),
        ("Pipeline()",             "Chains scaler + classifier for Logistic Regression"),
        ("joblib.dump()",          "Saves trained models to .pkl files"),
    ]
    for fn, desc in funcs:
        p = doc.add_paragraph()
        p.paragraph_format.left_indent = Inches(0.3)
        p.paragraph_format.space_after = Pt(3)
        r1 = p.add_run(f"{fn}  ")
        set_font(r1, name="Courier New", size=10, bold=True, color=(192, 0, 0))
        r2 = p.add_run(f"—  {desc}")
        set_font(r2, color=(50, 50, 50), size=10)

    doc.add_paragraph()
    heading(doc, "5c. Results", 2)
    results = [
        ("Random Forest ★",  "0.876", "0.854", "0.891 ± 0.006"),
        ("XGBoost",          "0.874", "0.854", "0.888 ± 0.008"),
        ("Ensemble",         "0.873", "0.852", "0.889 ± 0.011"),
        ("Logistic Regression","0.806","0.716","0.825 ± 0.011"),
    ]
    for name, auc, f1, cv in results:
        p = doc.add_paragraph()
        p.paragraph_format.left_indent = Inches(0.3)
        p.paragraph_format.space_after = Pt(3)
        r1 = p.add_run(f"{name}:  ")
        set_font(r1, bold=True, color=(31, 78, 121))
        r2 = p.add_run(f"Test AUC={auc}  |  F1={f1}  |  CV AUC={cv}")
        set_font(r2, color=(50, 50, 50))

    tip_box(doc, "If asked why AUC over accuracy — with 44.7% attack rate the dataset is near-balanced "
                 "so accuracy would be misleading. AUC measures how well the model ranks positives "
                 "above negatives at any threshold.")

    divider(doc)

    # ── PART 6 ─────────────────────────────────────────────────────────────────
    heading(doc, "PART 6 — Anomaly Detection  (src/anomaly_detection.py)", 1)
    body(doc, "Two unsupervised algorithms run with zero knowledge of attack labels:")

    heading(doc, "6a. Algorithms", 2)
    bullet(doc, "Isolation Forest  (sklearn.ensemble.IsolationForest)  —  "
                "Builds random trees and measures how quickly a point gets isolated. "
                "Anomalies are isolated in fewer splits → shorter path length → higher anomaly score.",
           "Isolation Forest")
    bullet(doc, "Local Outlier Factor  (sklearn.neighbors.LocalOutlierFactor)  —  "
                "Compares the local density of each point to its k nearest neighbours. "
                "Points in low-density regions get a high outlier score.",
           "Local Outlier Factor")

    doc.add_paragraph()
    heading(doc, "6b. Key Parameters & Functions", 2)
    params = [
        ("contamination=0.10",     "Tells both models to expect ~10% anomalies"),
        ("n_estimators=200",       "Isolation Forest: 200 trees for stable scores"),
        ("n_neighbors=20",         "LOF: compare each point to its 20 nearest neighbours"),
        ("StandardScaler()",       "Normalises all features before LOF (distance-sensitive)"),
        ("fit_predict()",          "Returns +1 (normal) or -1 (anomaly) for each session"),
        ("score_samples()",        "Returns raw anomaly score — lower = more anomalous in IF"),
        ("negative_outlier_factor_", "LOF's raw score — more negative = more anomalous"),
    ]
    for param, desc in params:
        p = doc.add_paragraph()
        p.paragraph_format.left_indent = Inches(0.3)
        p.paragraph_format.space_after = Pt(3)
        r1 = p.add_run(f"{param}  ")
        set_font(r1, name="Courier New", size=10, bold=True, color=(192, 0, 0))
        r2 = p.add_run(f"—  {desc}")
        set_font(r2, color=(50, 50, 50), size=10)

    doc.add_paragraph()
    heading(doc, "6c. Results", 2)
    label_value(doc, "Isolation Forest anomalies", "954  (10.0% of sessions)")
    label_value(doc, "LOF anomalies",              "954  (10.0% of sessions)")
    label_value(doc, "Consensus anomalies",        "418  (4.4% — flagged by BOTH)")
    label_value(doc, "Attacks in consensus",       "332  (79% of consensus set are real attacks)")

    tip_box(doc, "If asked about consensus — explain that requiring both detectors to agree reduces "
                 "false positives dramatically. The 79% precision validates the approach without "
                 "ever using labels during detection.")

    divider(doc)

    # ── PART 7 ─────────────────────────────────────────────────────────────────
    heading(doc, "PART 7 — React + ECharts Dashboard  (dashboard/)", 1)

    heading(doc, "7a. Tech Stack", 2)
    stack = [
        ("React 18",           "UI framework — component-based, state-driven page navigation"),
        ("Vite 5",             "Dev server and bundler — extremely fast HMR"),
        ("Apache ECharts",     "Chart engine — handles canvas rendering of 20+ chart types"),
        ("echarts-for-react",  "React wrapper — <ReactECharts option={opt} /> pattern"),
        ("Playwright",         "Headless Chromium — used to screenshot each dashboard page"),
        ("CSS Custom Properties","Design system with --bg, --cyan, --green, --red tokens"),
        ("JetBrains Mono",     "Monospace font for all numeric/data values"),
    ]
    for tool, desc in stack:
        p = doc.add_paragraph()
        p.paragraph_format.left_indent = Inches(0.3)
        p.paragraph_format.space_after = Pt(3)
        r1 = p.add_run(f"{tool}:  ")
        set_font(r1, bold=True, color=(31, 78, 121))
        r2 = p.add_run(desc)
        set_font(r2, color=(50, 50, 50))

    doc.add_paragraph()
    heading(doc, "7b. Dashboard Pages & Charts", 2)
    pages = [
        ("Overview",          ["Gauge chart — composite avg risk score",
                               "Donut chart — attack vs normal split",
                               "Bar chart — attack rate by protocol (TCP/UDP/ICMP)",
                               "Stacked histogram — risk score distribution by label",
                               "Donut chart — encryption coverage split",
                               "Bar chart — sessions by risk tier"]),
        ("Risk Analysis",     ["Scatter plot — IP reputation vs risk score (coloured by attack label)",
                               "Heatmap — Pearson correlation matrix across all numeric features",
                               "Bar chart — attack rate by encryption type",
                               "Dual-axis chart — avg risk score & attack rate vs failed logins"]),
        ("ML Models",         ["Grouped bar — AUC / F1 / Precision / Recall per model",
                               "Line chart — ROC curves for all 4 models",
                               "Radar chart — 6-metric model profile comparison",
                               "Bar chart — cross-validation AUC with test AUC dots",
                               "Metrics table — full precision/recall/F1/AUC breakdown"]),
        ("Anomaly Detection", ["Donut chart — IF only / LOF only / Consensus / Normal overlap",
                               "Scatter plot — Isolation Forest score vs LOF score",
                               "Bar chart — attack capture analysis in consensus set",
                               "Bar chart — avg risk: normal vs anomalous sessions",
                               "Table — top 20 most anomalous sessions with all signals"]),
        ("Session Inspector", ["Live search + multi-filter (tier, protocol, attack status)",
                               "Paginated sortable table — 15 rows per page",
                               "Click-to-inspect — opens per-session radar profile chart"]),
    ]
    for page_name, charts in pages:
        heading(doc, page_name, 3)
        for c in charts:
            bullet(doc, c)

    doc.add_paragraph()
    heading(doc, "7c. How Data Flows to the Dashboard", 2)
    steps = [
        "main.py runs the full Python pipeline",
        "src/export_data.py loads all results and writes dashboard/public/data/platform_data.json (~3 MB)",
        "React app fetches the JSON on load via fetch('/data/platform_data.json')",
        "Each page destructures the relevant slice of the JSON (kpis, overview, riskAnalysis, etc.)",
        "ECharts option objects are built inline — no global state manager needed",
    ]
    for i, step in enumerate(steps, 1):
        p = doc.add_paragraph()
        p.paragraph_format.left_indent = Inches(0.3)
        p.paragraph_format.space_after = Pt(3)
        r1 = p.add_run(f"Step {i}:  ")
        set_font(r1, bold=True, color=(31, 78, 121))
        r2 = p.add_run(step)
        set_font(r2, color=(50, 50, 50))

    tip_box(doc, "If asked why React over Streamlit — Streamlit is great for quick prototypes but "
                 "gives no control over layout, animations, or interactivity. React + ECharts lets "
                 "you build exactly the UI a SOC analyst would actually use.")

    divider(doc)

    # ── PART 8 ─────────────────────────────────────────────────────────────────
    heading(doc, "PART 8 — Complete Tech Stack Reference", 1)

    categories = [
        ("Data & Pipeline", [
            ("pandas 2.3",       "Data loading, cleaning, groupby aggregations, get_dummies encoding"),
            ("numpy 2.3",        "Array ops, histogram bins, linspace for ROC downsampling"),
            ("pyarrow 24",       "Parquet format for saving/loading anomaly results"),
            ("pathlib",          "OS-independent file path management throughout"),
        ]),
        ("Machine Learning", [
            ("scikit-learn 1.8", "RandomForest, LogisticRegression, Pipeline, StandardScaler, "
                                 "StratifiedKFold, train_test_split, all metrics"),
            ("xgboost 3.2",      "XGBClassifier with subsample, colsample_bytree, eval_metric=logloss"),
            ("joblib 1.5",       "Model serialisation — dump() and load() for .pkl files"),
            ("imbalanced-learn", "Available for SMOTE resampling if needed (not used — balanced data)"),
        ]),
        ("Visualisation (Python)", [
            ("matplotlib 3.10",  "Static chart generation for KPI reports and PNG exports"),
            ("seaborn 0.13",     "Heatmap for feature correlation matrix in reports"),
            ("plotly 6.7",       "Legacy Streamlit dashboard charts"),
        ]),
        ("Frontend", [
            ("React 18",         "UI framework, useState/useEffect/useMemo hooks"),
            ("Vite 5",           "Build tool, dev server on port 3000"),
            ("echarts 5.4",      "Core chart engine — all 20+ charts"),
            ("echarts-for-react","React wrapper component pattern"),
            ("Playwright 1.59",  "Headless screenshots of each dashboard page for LinkedIn"),
        ]),
        ("DevOps & Tools", [
            ("Git / GitHub",     "Version control, .gitignore excludes .pkl, PNGs, platform_data.json"),
            ("python-docx",      "This document was generated programmatically"),
            ("Pillow",           "LinkedIn image compositing — banner, carousel, grid posts"),
        ]),
    ]

    for cat, items in categories:
        heading(doc, cat, 2)
        for tool, desc in items:
            p = doc.add_paragraph()
            p.paragraph_format.left_indent = Inches(0.3)
            p.paragraph_format.space_after = Pt(3)
            r1 = p.add_run(f"{tool}:  ")
            set_font(r1, bold=True, name="Courier New", size=10, color=(192, 0, 0))
            r2 = p.add_run(desc)
            set_font(r2, color=(50, 50, 50), size=10)
        doc.add_paragraph()

    divider(doc)

    # ── PART 9 ─────────────────────────────────────────────────────────────────
    heading(doc, "PART 9 — Key Findings to Mention", 1)
    findings = [
        ("Encryption matters most",
         "Sessions with no encryption have a 2× higher attack rate than AES-encrypted sessions. "
         "This single feature has the biggest practical impact on risk score."),
        ("ICMP is the riskiest protocol",
         "ICMP sessions have a significantly higher attack rate than TCP. "
         "ICMP is commonly used in reconnaissance and ping-flood attacks."),
        ("Failed logins are a strong signal",
         "Average risk score rises sharply from 0 to 3 failed logins, "
         "then plateaus — suggesting brute-force attempts are concentrated in the 1–3 range."),
        ("Unsupervised validation works",
         "79% of consensus anomalies (flagged by both IF and LOF without any labels) "
         "are actual attacks. This means anomaly detection can work as a pre-filter "
         "even when labelled data is unavailable."),
        ("Ensemble did not beat Random Forest",
         "Despite combining three models with soft voting, the Ensemble (AUC=0.873) "
         "scored slightly below Random Forest alone (AUC=0.876) — showing that "
         "diversity of weak learners matters more than voting alone."),
        ("Risk score correlates with attack label",
         "The Pearson correlation between risk_score and attack_detected is the highest "
         "in the feature matrix — validating the weighting formula."),
    ]

    for title, detail in findings:
        heading(doc, title, 3)
        body(doc, detail, indent=True)

    divider(doc)

    # ── PART 10 ────────────────────────────────────────────────────────────────
    heading(doc, "PART 10 — Common Interview Questions & Answers", 1)

    qa = [
        ("Why did you choose Random Forest over XGBoost as the best model?",
         "Both scored nearly identically (0.876 vs 0.874 AUC). Random Forest was marginally "
         "better on the test set and had a slightly tighter CV std (0.006 vs 0.008), "
         "meaning it generalised more consistently across folds."),

        ("How did you handle class imbalance?",
         "The dataset was nearly balanced at 44.7% attack rate, so heavy resampling wasn't "
         "needed. I set class_weight='balanced' on Random Forest and Logistic Regression, "
         "and used stratify=y in train_test_split to maintain the same ratio in both sets."),

        ("What is the difference between Isolation Forest and LOF?",
         "Isolation Forest is tree-based — it isolates anomalies by randomly splitting features "
         "and measuring path length. LOF is density-based — it compares a point's local density "
         "to its neighbours. They catch different types of anomalies, which is why using both "
         "and requiring agreement (consensus) reduces false positives."),

        ("Why not use accuracy as the main metric?",
         "Accuracy treats false positives and false negatives equally. In cybersecurity, "
         "missing a real attack (false negative) is far more costly than raising a false "
         "alarm. ROC-AUC and F1 on the attack class better reflect model quality here."),

        ("Why did you build a custom risk score instead of just using model output?",
         "The ML model output is a black-box probability. The risk score is interpretable — "
         "an analyst can see exactly why a session scored 72: it had a bad IP reputation, "
         "used DES encryption, and accessed at an unusual time. That transparency is critical "
         "in a real SOC environment."),

        ("Why React + ECharts instead of Streamlit or Tableau?",
         "Streamlit doesn't give you control over layout, animations, or custom interactivity. "
         "Tableau requires a licence. React + ECharts gives full control — I could build "
         "the exact dark SOC-style UI with canvas-rendered charts that perform well "
         "on large datasets."),

        ("How would you deploy this in production?",
         "The Python pipeline would run on a schedule (cron or Airflow) ingesting live session "
         "logs. The React dashboard would be built (npm run build) and served via Nginx or "
         "Vercel. The ML models would be served via a FastAPI endpoint with joblib.load(). "
         "The risk scorer runs at ingest time as a lightweight function — no model needed."),
    ]

    for q, a in qa:
        heading(doc, f"Q: {q}", 3)
        p = doc.add_paragraph()
        p.paragraph_format.left_indent = Inches(0.3)
        p.paragraph_format.space_after = Pt(8)
        r1 = p.add_run("A:  ")
        set_font(r1, bold=True, color=(0, 112, 192))
        r2 = p.add_run(a)
        set_font(r2, color=(50, 50, 50))

    divider(doc)

    # ── PART 11 ────────────────────────────────────────────────────────────────
    heading(doc, "PART 11 — One-Line Summary for Each Component", 1)
    body(doc, "Use these in resumes, cover letters, or LinkedIn bullet points:")
    doc.add_paragraph()

    one_liners = [
        ("Data Pipeline",       "Built an end-to-end data pipeline in pandas that cleans, encodes, "
                                "and engineers features from 9,537 raw network sessions."),
        ("Risk Scoring",        "Designed a 6-signal weighted risk scoring engine that classifies "
                                "every session into Low / Medium / High / Critical tiers."),
        ("ML Classification",   "Trained and compared Random Forest, XGBoost, Logistic Regression, "
                                "and Ensemble classifiers achieving ROC-AUC of 0.876."),
        ("Anomaly Detection",   "Applied Isolation Forest and LOF in consensus mode to detect "
                                "anomalous sessions without any labelled data."),
        ("React Dashboard",     "Built a 5-page SOC dashboard in React 18 with 20+ Apache ECharts "
                                "visualisations including scatter plots, heatmaps, ROC curves, "
                                "and a per-session radar inspector."),
    ]

    for component, line in one_liners:
        p = doc.add_paragraph()
        p.paragraph_format.left_indent = Inches(0.3)
        p.paragraph_format.space_after = Pt(6)
        r1 = p.add_run(f"{component}:  ")
        set_font(r1, bold=True, color=(31, 78, 121))
        r2 = p.add_run(line)
        set_font(r2, color=(50, 50, 50))

    divider(doc)

    # ── Footer ─────────────────────────────────────────────────────────────────
    doc.add_paragraph()
    foot = doc.add_paragraph()
    foot.alignment = WD_ALIGN_PARAGRAPH.CENTER
    r = foot.add_run("GitHub: github.com/Bhanupandavula/Cyber_Risk_AI-Dashboard")
    set_font(r, bold=True, color=(0, 112, 192), size=11)

    doc.save(OUT)
    print(f"Document saved: {OUT}")
    print(f"Size: {OUT.stat().st_size / 1024:.0f} KB")


if __name__ == "__main__":
    build()
