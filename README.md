# 🩺 MediScan AI — Cancer Diagnosis Intelligence Dashboard

> A full-stack Data Mining + ML + Explainable AI web application for hospital oncology departments.

![Version](https://img.shields.io/badge/version-1.0.0-00d4aa)
![Python](https://img.shields.io/badge/python-3.10+-3776AB)
![React](https://img.shields.io/badge/react-18-61DAFB)
![License](https://img.shields.io/badge/license-MIT-green)

## 🌟 Overview

MediScan AI is a hospital-facing dashboard that ingests patient medical imaging metadata and radiomic features, runs an AI classification model to predict cancer type and stage, and presents results through a rich, interactive analytics dashboard.

### Key Highlights
- 🧬 **Data Mining** — EDA visualizations on 600+ synthetic patient records with 45 features
- 🤖 **ML Model** — XGBoost classifier for cancer stage prediction (4-class)
- 🧠 **Explainable AI** — SHAP explanations show *why* the AI made each decision
- 🏥 **Full-Stack** — FastAPI backend + React Tailwind frontend
- 📊 **Interactive Dashboard** — Real-time analytics, charts, priority queue

---

## 📁 Project Structure

```
cancer-diagnosis-dashboard/
├── data/
│   ├── generate_data.py          # Synthetic patient data generator
│   ├── raw/patients.csv          # Raw generated data
│   └── processed/patients_clean.csv
├── notebooks/
│   └── eda.py                    # 9 publication-quality EDA visualizations
├── ml/
│   ├── train_model.py            # XGBoost training pipeline
│   ├── evaluate.py               # Model evaluation + charts
│   ├── shap_explainer.py         # SHAP explainability module
│   └── models/                   # Saved model artifacts (.pkl)
├── backend/
│   ├── main.py                   # FastAPI entry point
│   ├── database.py               # SQLAlchemy config
│   ├── models.py                 # ORM models (Patient, Doctor)
│   ├── schemas.py                # Pydantic schemas
│   ├── seed.py                   # DB seeder script
│   └── routers/
│       ├── auth.py               # JWT authentication
│       ├── patients.py           # Patient CRUD + filters
│       ├── predict.py            # ML inference + SHAP
│       └── analytics.py          # Hospital statistics
└── frontend/
    ├── src/
    │   ├── components/           # Sidebar, StatCard, RiskBadge, ShapChart, etc.
    │   ├── pages/                # Login, Dashboard, Patients, PatientProfile, Analytics, PriorityQueue
    │   ├── context/AuthContext   # JWT auth state
    │   └── api/client.js         # Axios client
    └── tailwind.config.js        # Dark clinical design system
```

---

## 🚀 Quick Start

### Prerequisites
- Python 3.10+
- Node.js 18+
- pip

### 1. Generate Data
```bash
cd data
python generate_data.py
```

### 2. Train ML Model
```bash
cd ml
pip install scikit-learn xgboost shap joblib pandas numpy
python train_model.py
python evaluate.py
```

### 3. Run EDA (Optional)
```bash
cd notebooks
pip install matplotlib seaborn
python eda.py
```

### 4. Start Backend
```bash
cd backend
pip install -r requirements.txt
python seed.py        # Seeds database with 600 patients + 5 doctors
uvicorn main:app --reload --port 8000
```

### 5. Start Frontend
```bash
cd frontend
npm install
npm run dev
```

Open **http://localhost:3000** in your browser.

---

## 🔑 Demo Credentials

| Username      | Password   | Role       |
|---------------|------------|------------|
| `dr.patel`    | `demo1234` | Oncologist |
| `dr.kim`      | `demo1234` | Oncologist |
| `dr.nguyen`   | `demo1234` | Radiologist|
| `dr.garcia`   | `demo1234` | Oncologist |
| `admin`       | `admin123` | Admin      |

---

## 🛠️ Tech Stack

| Layer     | Technology                                        |
|-----------|---------------------------------------------------|
| Data      | Pandas, NumPy, Matplotlib, Seaborn                |
| ML        | XGBoost, Scikit-learn, SHAP                       |
| Backend   | FastAPI, SQLAlchemy, SQLite, JWT, bcrypt           |
| Frontend  | React 18, Tailwind CSS, Recharts, React Query      |
| Design    | Dark clinical theme with glassmorphism             |

---

## 📊 Features

### Dashboard
- 6 KPI stat cards (patients, critical, high-risk, AI confidence, override rate, metastasis)
- Cancer type donut chart
- Stage distribution bar chart
- Monthly admissions area chart
- Critical patients quick-view table

### Patient Registry
- Full-text search by ID or name
- Filter by cancer type, stage, risk level
- Sort by age, confidence, admission date
- Pagination (20 per page)
- CSV export

### Patient Profile
- 3-column layout: patient info, AI diagnosis, clinical data
- AI confidence gauge (semicircle)
- SHAP explanation chart (top 5 features)
- Stage probability bars
- DICOM metadata, biomarkers, radiomic feature bars

### Analytics
- Cancer & stage distribution charts
- Age distribution histogram
- Risk by cancer type (stacked bar)
- Monthly trend
- Doctor performance table with AI agreement rate

### Priority Queue
- Color-coded critical/high-risk patient cards
- Sorted by AI confidence (most urgent first)
- Quick navigation to patient profiles

---

## 📡 API Endpoints

| Method | Endpoint                        | Description              |
|--------|---------------------------------|--------------------------|
| POST   | `/auth/login`                   | JWT login                |
| GET    | `/auth/me`                      | Current user             |
| GET    | `/patients`                     | List (filter/sort/page)  |
| GET    | `/patients/{id}`                | Single patient           |
| POST   | `/patients/{id}/override`       | Doctor override          |
| POST   | `/predict`                      | ML prediction + SHAP     |
| GET    | `/analytics/overview`           | KPI overview             |
| GET    | `/analytics/cancer-distribution`| Cancer type counts       |
| GET    | `/analytics/stage-distribution` | Stage counts             |
| GET    | `/analytics/monthly-trend`      | Monthly admissions       |
| GET    | `/analytics/doctor-performance` | Doctor stats             |
| GET    | `/analytics/age-distribution`   | Age buckets              |
| GET    | `/analytics/risk-by-cancer`     | Risk × cancer matrix     |

---

## 📄 License

MIT License
