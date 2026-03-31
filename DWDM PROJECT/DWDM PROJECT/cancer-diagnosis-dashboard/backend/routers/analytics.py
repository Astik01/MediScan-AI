"""
MediScan AI — Analytics Router
Hospital-wide statistics and trend endpoints.
"""

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func
from collections import defaultdict

from database import get_db
from models import Patient

router = APIRouter(prefix="/analytics", tags=["Analytics"])


@router.get("/overview")
def get_overview(db: Session = Depends(get_db)):
    total = db.query(Patient).count()
    critical = db.query(Patient).filter(Patient.risk_level == "Critical").count()
    high_risk = db.query(Patient).filter(Patient.risk_level == "High").count()
    avg_conf = db.query(func.avg(Patient.ai_confidence)).scalar() or 0
    override_count = db.query(Patient).filter(Patient.doctor_override == 1).count()
    metastasis_count = db.query(Patient).filter(Patient.metastasis_present == 1).count()

    return {
        "total_patients": total,
        "critical_cases": critical,
        "high_risk_cases": high_risk,
        "avg_ai_confidence": round(float(avg_conf), 3),
        "override_rate": round(override_count / max(total, 1), 3),
        "metastasis_rate": round(metastasis_count / max(total, 1), 3),
    }


@router.get("/cancer-distribution")
def cancer_distribution(db: Session = Depends(get_db)):
    results = db.query(Patient.cancer_type, func.count(Patient.id)).group_by(Patient.cancer_type).all()
    return {row[0]: row[1] for row in results}


@router.get("/stage-distribution")
def stage_distribution(db: Session = Depends(get_db)):
    results = db.query(Patient.cancer_stage, func.count(Patient.id)).group_by(Patient.cancer_stage).all()
    return {row[0]: row[1] for row in results}


@router.get("/monthly-trend")
def monthly_trend(db: Session = Depends(get_db)):
    patients = db.query(Patient.admission_date).all()
    month_counts = defaultdict(int)
    for (date_str,) in patients:
        if date_str and len(date_str) >= 7:
            month_counts[date_str[:7]] += 1
    sorted_months = sorted(month_counts.items())
    return [{"month": m, "count": c} for m, c in sorted_months]


@router.get("/doctor-performance")
def doctor_performance(db: Session = Depends(get_db)):
    doctors = db.query(Patient.assigned_doctor).distinct().all()
    result = []
    for (doctor,) in doctors:
        total = db.query(Patient).filter(Patient.assigned_doctor == doctor).count()
        overrides = db.query(Patient).filter(Patient.assigned_doctor == doctor, Patient.doctor_override == 1).count()
        result.append({"doctor": doctor, "patients": total, "override_rate": round(overrides / max(total, 1), 3)})
    result.sort(key=lambda x: x["patients"], reverse=True)
    return result


@router.get("/age-distribution")
def age_distribution(db: Session = Depends(get_db)):
    patients = db.query(Patient.age).all()
    buckets = {"20-30": 0, "30-40": 0, "40-50": 0, "50-60": 0, "60-70": 0, "70+": 0}
    for (age,) in patients:
        if age < 30: buckets["20-30"] += 1
        elif age < 40: buckets["30-40"] += 1
        elif age < 50: buckets["40-50"] += 1
        elif age < 60: buckets["50-60"] += 1
        elif age < 70: buckets["60-70"] += 1
        else: buckets["70+"] += 1
    return buckets


@router.get("/risk-by-cancer")
def risk_by_cancer(db: Session = Depends(get_db)):
    results = db.query(Patient.cancer_type, Patient.risk_level, func.count(Patient.id)).group_by(Patient.cancer_type, Patient.risk_level).all()
    grouped = defaultdict(lambda: {"Low": 0, "Moderate": 0, "High": 0, "Critical": 0})
    for cancer, risk, count in results:
        grouped[cancer][risk] = count
    return [{"cancer_type": cancer, **risks} for cancer, risks in sorted(grouped.items())]
