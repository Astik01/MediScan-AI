"""
MediScan AI — SQLAlchemy ORM Models
"""

from sqlalchemy import Column, Integer, String, Float
from database import Base


class Patient(Base):
    __tablename__ = "patients"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    patient_id = Column(String, unique=True, index=True)
    name = Column(String)
    age = Column(Integer)
    gender = Column(String)
    ward = Column(String)
    assigned_doctor = Column(String)
    admission_date = Column(String)

    # Diagnosis
    cancer_type = Column(String, index=True)
    cancer_stage = Column(String, index=True)
    risk_level = Column(String, index=True)
    ai_confidence = Column(Float)
    doctor_override = Column(Integer, default=0)

    # DICOM metadata
    dicom_modality = Column(String)
    dicom_body_part = Column(String)
    dicom_slice_thickness = Column(Float)
    dicom_pixel_spacing = Column(Float)
    dicom_kvp = Column(Integer)
    dicom_exposure_time = Column(Integer)
    scan_date = Column(String)

    # Radiomic features (16)
    radiomic_tumor_size_cm = Column(Float)
    radiomic_sphericity = Column(Float)
    radiomic_surface_area_cm2 = Column(Float)
    radiomic_compactness = Column(Float)
    radiomic_elongation = Column(Float)
    radiomic_edge_irregularity = Column(Float)
    radiomic_texture_entropy = Column(Float)
    radiomic_texture_contrast = Column(Float)
    radiomic_texture_homogeneity = Column(Float)
    radiomic_texture_correlation = Column(Float)
    radiomic_mean_intensity = Column(Float)
    radiomic_intensity_variance = Column(Float)
    radiomic_density_score = Column(Float)
    radiomic_necrosis_ratio = Column(Float)
    radiomic_vascular_invasion = Column(Integer)
    radiomic_enhancement_ratio = Column(Float)

    # Clinical fields
    lymph_node_involvement = Column(Integer)
    metastasis_present = Column(Integer)
    biomarker_cea = Column(Float)
    biomarker_ca125 = Column(Float)
    biomarker_psa = Column(Float)
    prior_treatment = Column(String)
    family_history = Column(Integer)
    smoking_history = Column(Integer)
    bmi = Column(Float)
    comorbidities_count = Column(Integer)


class Doctor(Base):
    __tablename__ = "doctors"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    username = Column(String, unique=True, index=True)
    hashed_password = Column(String)
    role = Column(String, default="oncologist")
