"""
MediScan AI — Pydantic Schemas
Request/response validation models.
"""

from pydantic import BaseModel, computed_field
from typing import Optional, List, Dict


# === Auth ===
class LoginRequest(BaseModel):
    username: str
    password: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"


class UserResponse(BaseModel):
    username: str
    role: str


# === Timeline ===
class TimelineStep(BaseModel):
    stage: str
    date: str
    status: str  # "completed" | "current" | "upcoming"


# === Patient ===
class PatientOut(BaseModel):
    id: int
    patient_id: str
    name: str
    age: int
    gender: str
    ward: str
    assigned_doctor: str
    admission_date: str
    cancer_type: str
    cancer_stage: str
    risk_level: str
    ai_confidence: float
    doctor_override: int
    dicom_modality: str
    dicom_body_part: str
    dicom_slice_thickness: float
    dicom_pixel_spacing: float
    dicom_kvp: int
    dicom_exposure_time: int
    scan_date: str
    radiomic_tumor_size_cm: float
    radiomic_sphericity: float
    radiomic_surface_area_cm2: float
    radiomic_compactness: float
    radiomic_elongation: float
    radiomic_edge_irregularity: float
    radiomic_texture_entropy: float
    radiomic_texture_contrast: float
    radiomic_texture_homogeneity: float
    radiomic_texture_correlation: float
    radiomic_mean_intensity: float
    radiomic_intensity_variance: float
    radiomic_density_score: float
    radiomic_necrosis_ratio: float
    radiomic_vascular_invasion: int
    radiomic_enhancement_ratio: float
    lymph_node_involvement: int
    metastasis_present: int
    biomarker_cea: float
    biomarker_ca125: float
    biomarker_psa: float
    prior_treatment: str
    family_history: int
    smoking_history: int
    bmi: float
    comorbidities_count: int
    timeline: Optional[List[TimelineStep]] = None

    class Config:
        from_attributes = True


class PatientListResponse(BaseModel):
    total: int
    page: int
    patients: List[PatientOut]


class OverrideRequest(BaseModel):
    doctor_decision: str
    notes: Optional[str] = ""


class OverrideResponse(BaseModel):
    updated: bool
    patient_id: str


class PatientCreate(BaseModel):
    patient_id: str
    name: str
    age: int
    gender: str
    ward: str
    assigned_doctor: str
    admission_date: str
    cancer_type: str
    cancer_stage: str
    risk_level: str
    ai_confidence: float
    dicom_modality: str = "CT"
    dicom_body_part: str = "Unknown"
    dicom_slice_thickness: float = 2.0
    dicom_pixel_spacing: float = 0.7
    dicom_kvp: int = 120
    dicom_exposure_time: int = 250
    scan_date: str = ""
    radiomic_tumor_size_cm: float = 2.0
    radiomic_sphericity: float = 0.7
    radiomic_surface_area_cm2: float = 8.0
    radiomic_compactness: float = 0.6
    radiomic_elongation: float = 0.7
    radiomic_edge_irregularity: float = 0.3
    radiomic_texture_entropy: float = 3.0
    radiomic_texture_contrast: float = 1.5
    radiomic_texture_homogeneity: float = 0.5
    radiomic_texture_correlation: float = 0.5
    radiomic_mean_intensity: float = 180.0
    radiomic_intensity_variance: float = 800.0
    radiomic_density_score: float = 0.5
    radiomic_necrosis_ratio: float = 0.1
    radiomic_vascular_invasion: int = 0
    radiomic_enhancement_ratio: float = 1.2
    lymph_node_involvement: int = 0
    metastasis_present: int = 0
    biomarker_cea: float = 5.0
    biomarker_ca125: float = 30.0
    biomarker_psa: float = 4.0
    prior_treatment: str = "None"
    family_history: int = 0
    smoking_history: int = 0
    bmi: float = 25.0
    comorbidities_count: int = 0


# === Predict ===
class PredictRequest(BaseModel):
    age: int
    gender: str
    cancer_type: str
    bmi: float
    smoking_history: int
    family_history: int
    comorbidities_count: int = 0
    lymph_node_involvement: int = 0
    metastasis_present: int = 0
    biomarker_cea: float = 5.0
    biomarker_ca125: float = 30.0
    biomarker_psa: float = 4.0
    dicom_slice_thickness: float = 2.0
    dicom_pixel_spacing: float = 0.7
    dicom_kvp: int = 120
    dicom_exposure_time: int = 250
    radiomic_tumor_size_cm: float = 2.0
    radiomic_sphericity: float = 0.7
    radiomic_surface_area_cm2: float = 8.0
    radiomic_compactness: float = 0.6
    radiomic_elongation: float = 0.7
    radiomic_edge_irregularity: float = 0.3
    radiomic_texture_entropy: float = 3.0
    radiomic_texture_contrast: float = 1.5
    radiomic_texture_homogeneity: float = 0.5
    radiomic_texture_correlation: float = 0.5
    radiomic_mean_intensity: float = 180.0
    radiomic_intensity_variance: float = 800.0
    radiomic_density_score: float = 0.5
    radiomic_necrosis_ratio: float = 0.1
    radiomic_vascular_invasion: int = 0
    radiomic_enhancement_ratio: float = 1.2
    prior_treatment: str = "None"


class ShapFeature(BaseModel):
    feature: str
    value: float
    shap_impact: float
    direction: str


class PredictResponse(BaseModel):
    predicted_stage: str
    confidence: float
    risk_level: str
    probabilities: Dict[str, float]
    shap_explanation: List[ShapFeature]


# === Analytics ===
class OverviewResponse(BaseModel):
    total_patients: int
    critical_cases: int
    high_risk_cases: int
    avg_ai_confidence: float
    override_rate: float
    metastasis_rate: float
