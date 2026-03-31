"""
MediScan AI — Patients Router
CRUD, search, filter, sort, paginate, and doctor override.
"""

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import asc, desc
from typing import Optional
from datetime import datetime, timedelta

from database import get_db
from models import Patient, Doctor
from schemas import PatientOut, PatientListResponse, OverrideRequest, OverrideResponse, PatientCreate, TimelineStep
from routers.auth import get_current_user

router = APIRouter(prefix="/patients", tags=["Patients"])


# ── Timeline generation ───────────────────────────────────────────────
TIMELINE_STAGES = ["Diagnosis", "Pathology", "Treatment 1 (Chemo)", "Imaging", "Treatment 2 (Targeted)"]

# How many steps are completed based on cancer stage
STAGE_PROGRESS = {
    "Stage I":   1,   # Diagnosis completed, Pathology current
    "Stage II":  2,   # Diagnosis+Pathology completed, Treatment 1 current
    "Stage III": 3,   # Diagnosis+Pathology+Treatment1 completed, Imaging current
    "Stage IV":  4,   # Diagnosis+Pathology+Treatment1+Imaging completed, Treatment 2 current
}


def generate_timeline(cancer_stage: str, admission_date: str) -> list:
    """Auto-generate a 5-step treatment timeline based on cancer stage."""
    completed_count = STAGE_PROGRESS.get(cancer_stage, 1)

    # Parse admission date for deriving step dates
    try:
        base_date = datetime.strptime(admission_date, "%Y-%m-%d")
    except Exception:
        base_date = datetime(2024, 1, 1)

    timeline = []
    for i, stage_name in enumerate(TIMELINE_STAGES):
        step_date = (base_date + timedelta(days=i * 14)).strftime("%Y-%m-%d")

        if i < completed_count:
            status = "completed"
        elif i == completed_count:
            status = "current"
        else:
            status = "upcoming"

        timeline.append(TimelineStep(stage=stage_name, date=step_date, status=status))

    return timeline


def patient_with_timeline(patient_orm) -> PatientOut:
    """Convert an ORM Patient to PatientOut with auto-generated timeline."""
    out = PatientOut.model_validate(patient_orm)
    out.timeline = generate_timeline(patient_orm.cancer_stage, patient_orm.admission_date or "")
    return out


# ── Routes ─────────────────────────────────────────────────────────────

@router.get("", response_model=PatientListResponse)
def list_patients(
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=100),
    cancer_type: Optional[str] = None,
    stage: Optional[str] = None,
    risk_level: Optional[str] = None,
    ward: Optional[str] = None,
    search: Optional[str] = None,
    sort_by: Optional[str] = None,
    sort_order: str = Query("asc", pattern="^(asc|desc)$"),
    db: Session = Depends(get_db),
):
    query = db.query(Patient)

    if cancer_type:
        query = query.filter(Patient.cancer_type == cancer_type)
    if stage:
        query = query.filter(Patient.cancer_stage == stage)
    if risk_level:
        query = query.filter(Patient.risk_level == risk_level)
    if ward:
        query = query.filter(Patient.ward == ward)
    if search:
        query = query.filter(
            (Patient.patient_id.ilike(f"%{search}%")) |
            (Patient.name.ilike(f"%{search}%"))
        )

    sort_col_map = {
        "age": Patient.age,
        "ai_confidence": Patient.ai_confidence,
        "admission_date": Patient.admission_date,
        "risk_level": Patient.risk_level,
    }
    if sort_by and sort_by in sort_col_map:
        col = sort_col_map[sort_by]
        query = query.order_by(desc(col) if sort_order == "desc" else asc(col))
    else:
        query = query.order_by(Patient.id)

    total = query.count()
    offset = (page - 1) * limit
    patients = query.offset(offset).limit(limit).all()

    return PatientListResponse(
        total=total,
        page=page,
        patients=[patient_with_timeline(p) for p in patients],
    )


@router.get("/{patient_id}", response_model=PatientOut)
def get_patient(patient_id: str, db: Session = Depends(get_db)):
    patient = db.query(Patient).filter(Patient.patient_id == patient_id).first()
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found")
    return patient_with_timeline(patient)


@router.post("", response_model=PatientOut)
def create_patient(
    patient: PatientCreate,
    db: Session = Depends(get_db),
):
    # Check if patient ID already exists
    existing = db.query(Patient).filter(Patient.patient_id == patient.patient_id).first()
    if existing:
        raise HTTPException(status_code=400, detail="Patient ID already exists")
    
    # Create new patient
    new_patient = Patient(**patient.model_dump(), doctor_override=0)
    db.add(new_patient)
    db.commit()
    db.refresh(new_patient)
    
    return patient_with_timeline(new_patient)


@router.post("/{patient_id}/override", response_model=OverrideResponse)
def override_prediction(
    patient_id: str,
    request: OverrideRequest,
    db: Session = Depends(get_db),
    current_user: Doctor = Depends(get_current_user),
):
    patient = db.query(Patient).filter(Patient.patient_id == patient_id).first()
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found")

    patient.doctor_override = 1
    patient.cancer_stage = request.doctor_decision
    db.commit()

    return OverrideResponse(updated=True, patient_id=patient_id)


@router.delete("/{patient_id}")
def delete_patient(
    patient_id: str,
    db: Session = Depends(get_db),
):
    patient = db.query(Patient).filter(Patient.patient_id == patient_id).first()
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found")
    
    db.delete(patient)
    db.commit()
    
    return {"message": "Patient deleted successfully", "patient_id": patient_id}
