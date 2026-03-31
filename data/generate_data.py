"""
MediScan AI — Synthetic Patient Data Generator
Generates 600 realistic cancer patient records with 45 features.
"""

import os
import random
import numpy as np
import pandas as pd
from datetime import datetime, timedelta

random.seed(42)
np.random.seed(42)

NUM_PATIENTS = 600

# === Constants ===
CANCER_TYPES = ["Lung", "Breast", "Colon", "Prostate", "Liver"]
CANCER_STAGES = ["Stage I", "Stage II", "Stage III", "Stage IV"]
STAGE_WEIGHTS = [0.21, 0.33, 0.27, 0.19]
GENDERS = ["Male", "Female"]
WARDS = ["Oncology A", "Oncology B", "Oncology C", "Radiology Wing", "ICU Oncology"]
DOCTORS = ["Dr. Patel", "Dr. Kim", "Dr. Nguyen", "Dr. Garcia", "Dr. Thompson",
           "Dr. Roberts", "Dr. Chen", "Dr. Williams", "Dr. Anderson", "Dr. Martinez"]
MODALITIES = ["CT", "MRI", "PET-CT", "X-Ray", "Ultrasound"]
BODY_PARTS = ["Chest", "Abdomen", "Pelvis", "Brain", "Liver", "Breast", "Colon"]
TREATMENTS = ["None", "Chemotherapy", "Radiation", "Surgery", "Immunotherapy",
              "Chemotherapy + Radiation", "Surgery + Chemotherapy"]

START_DATE = datetime(2022, 1, 1)
END_DATE = datetime(2024, 6, 30)
DATE_RANGE_DAYS = (END_DATE - START_DATE).days


def random_date(start=START_DATE, days_range=DATE_RANGE_DAYS):
    return start + timedelta(days=random.randint(0, days_range))


def derive_risk_level(stage, ai_conf, metastasis, tumor_size):
    score = 0
    if stage == "Stage IV":
        score += 4
    elif stage == "Stage III":
        score += 3
    elif stage == "Stage II":
        score += 2
    else:
        score += 1
    if metastasis:
        score += 2
    if tumor_size > 4.0:
        score += 1
    if ai_conf < 0.6:
        score += 1

    if score >= 7:
        return "Critical"
    elif score >= 5:
        return "High"
    elif score >= 3:
        return "Moderate"
    else:
        return "Low"


def generate_patients(n=NUM_PATIENTS):
    records = []
    for i in range(1, n + 1):
        patient_id = f"PAT-{i:04d}"
        name = f"Patient {i:04d}"
        age = int(np.clip(np.random.normal(58, 12), 22, 85))
        gender = random.choice(GENDERS)
        ward = random.choice(WARDS)
        assigned_doctor = random.choice(DOCTORS)
        admission_date = random_date()
        scan_date = admission_date + timedelta(days=random.randint(1, 14))

        cancer_type = random.choice(CANCER_TYPES)
        cancer_stage = random.choices(CANCER_STAGES, weights=STAGE_WEIGHTS, k=1)[0]

        # DICOM metadata
        dicom_modality = random.choice(MODALITIES)
        body_part_map = {
            "Lung": "Chest", "Breast": "Breast", "Colon": "Colon",
            "Prostate": "Pelvis", "Liver": "Liver"
        }
        dicom_body_part = body_part_map.get(cancer_type, random.choice(BODY_PARTS))
        dicom_slice_thickness = round(np.random.uniform(0.5, 5.0), 2)
        dicom_pixel_spacing = round(np.random.uniform(0.3, 1.2), 3)
        dicom_kvp = random.choice([80, 100, 120, 140])
        dicom_exposure_time = random.randint(100, 500)

        # Radiomic features — correlated with stage
        stage_factor = CANCER_STAGES.index(cancer_stage) / 3.0  # 0.0 to 1.0
        radiomic_tumor_size_cm = round(np.clip(
            np.random.normal(1.5 + stage_factor * 4.0, 1.0), 0.5, 7.0), 2)
        radiomic_sphericity = round(np.clip(
            np.random.normal(0.8 - stage_factor * 0.3, 0.15), 0.3, 1.0), 3)
        radiomic_surface_area_cm2 = round(np.clip(
            radiomic_tumor_size_cm * np.random.uniform(2.5, 4.5), 1.5, 18.0), 2)
        radiomic_compactness = round(np.clip(
            np.random.normal(0.7 - stage_factor * 0.3, 0.15), 0.2, 1.0), 3)
        radiomic_elongation = round(np.clip(
            np.random.normal(0.7, 0.15), 0.4, 1.0), 3)
        radiomic_edge_irregularity = round(np.clip(
            np.random.normal(0.2 + stage_factor * 0.5, 0.15), 0.0, 1.0), 3)
        radiomic_texture_entropy = round(np.clip(
            np.random.normal(2.5 + stage_factor * 1.5, 0.7), 1.5, 5.0), 3)
        radiomic_texture_contrast = round(np.clip(
            np.random.normal(1.0 + stage_factor * 1.5, 0.5), 0.5, 3.5), 3)
        radiomic_texture_homogeneity = round(np.clip(
            np.random.normal(0.7 - stage_factor * 0.4, 0.15), 0.1, 1.0), 3)
        radiomic_texture_correlation = round(np.clip(
            np.random.uniform(0.0, 1.0), 0.0, 1.0), 3)
        radiomic_mean_intensity = round(np.clip(
            np.random.normal(180 + stage_factor * 50, 30), 100, 280), 1)
        radiomic_intensity_variance = round(np.clip(
            np.random.normal(800 + stage_factor * 700, 250), 400, 2000), 1)
        radiomic_density_score = round(np.clip(
            np.random.normal(0.3 + stage_factor * 0.4, 0.15), 0.0, 1.0), 3)
        radiomic_necrosis_ratio = round(np.clip(
            np.random.normal(0.05 + stage_factor * 0.25, 0.1), 0.0, 0.5), 3)
        radiomic_vascular_invasion = 1 if random.random() < (0.1 + stage_factor * 0.5) else 0
        radiomic_enhancement_ratio = round(np.clip(
            np.random.normal(1.0 + stage_factor * 0.8, 0.3), 0.6, 2.5), 3)

        # Clinical fields
        lymph_node_involvement = 1 if random.random() < (0.15 + stage_factor * 0.5) else 0
        metastasis_present = 1 if random.random() < (0.05 + stage_factor * 0.35) else 0
        biomarker_cea = round(np.clip(np.random.lognormal(1.0 + stage_factor, 0.5), 0.5, 50.0), 2)
        biomarker_ca125 = round(np.clip(np.random.lognormal(2.5 + stage_factor * 0.8, 0.6), 5.0, 500.0), 2)
        biomarker_psa = round(np.clip(np.random.lognormal(1.2 + stage_factor * 0.5, 0.5), 0.5, 50.0), 2)
        prior_treatment = random.choice(TREATMENTS)
        family_history = 1 if random.random() < 0.35 else 0
        smoking_history = 1 if random.random() < 0.40 else 0
        bmi = round(np.clip(np.random.normal(27, 4), 16, 45), 1)
        comorbidities_count = random.choices([0, 1, 2, 3, 4], weights=[30, 30, 20, 15, 5], k=1)[0]

        # AI confidence (higher for clearer cases, lower for borderline)
        ai_confidence = round(np.clip(np.random.normal(0.85, 0.08), 0.55, 0.99), 3)
        doctor_override = 1 if random.random() < 0.07 else 0

        risk_level = derive_risk_level(
            cancer_stage, ai_confidence, metastasis_present, radiomic_tumor_size_cm)

        records.append({
            "patient_id": patient_id, "name": name, "age": age, "gender": gender,
            "ward": ward, "assigned_doctor": assigned_doctor,
            "admission_date": admission_date.strftime("%Y-%m-%d"),
            "cancer_type": cancer_type, "cancer_stage": cancer_stage,
            "risk_level": risk_level, "ai_confidence": ai_confidence,
            "doctor_override": doctor_override,
            "dicom_modality": dicom_modality, "dicom_body_part": dicom_body_part,
            "dicom_slice_thickness": dicom_slice_thickness,
            "dicom_pixel_spacing": dicom_pixel_spacing,
            "dicom_kvp": dicom_kvp, "dicom_exposure_time": dicom_exposure_time,
            "scan_date": scan_date.strftime("%Y-%m-%d"),
            "radiomic_tumor_size_cm": radiomic_tumor_size_cm,
            "radiomic_sphericity": radiomic_sphericity,
            "radiomic_surface_area_cm2": radiomic_surface_area_cm2,
            "radiomic_compactness": radiomic_compactness,
            "radiomic_elongation": radiomic_elongation,
            "radiomic_edge_irregularity": radiomic_edge_irregularity,
            "radiomic_texture_entropy": radiomic_texture_entropy,
            "radiomic_texture_contrast": radiomic_texture_contrast,
            "radiomic_texture_homogeneity": radiomic_texture_homogeneity,
            "radiomic_texture_correlation": radiomic_texture_correlation,
            "radiomic_mean_intensity": radiomic_mean_intensity,
            "radiomic_intensity_variance": radiomic_intensity_variance,
            "radiomic_density_score": radiomic_density_score,
            "radiomic_necrosis_ratio": radiomic_necrosis_ratio,
            "radiomic_vascular_invasion": radiomic_vascular_invasion,
            "radiomic_enhancement_ratio": radiomic_enhancement_ratio,
            "lymph_node_involvement": lymph_node_involvement,
            "metastasis_present": metastasis_present,
            "biomarker_cea": biomarker_cea, "biomarker_ca125": biomarker_ca125,
            "biomarker_psa": biomarker_psa, "prior_treatment": prior_treatment,
            "family_history": family_history, "smoking_history": smoking_history,
            "bmi": bmi, "comorbidities_count": comorbidities_count,
        })

    return pd.DataFrame(records)


if __name__ == "__main__":
    base_dir = os.path.dirname(os.path.abspath(__file__))
    raw_dir = os.path.join(base_dir, "raw")
    processed_dir = os.path.join(base_dir, "processed")
    os.makedirs(raw_dir, exist_ok=True)
    os.makedirs(processed_dir, exist_ok=True)

    df = generate_patients()

    # Save raw
    raw_path = os.path.join(raw_dir, "patients.csv")
    df.to_csv(raw_path, index=False)
    print(f"[✓] Raw data saved: {raw_path} ({df.shape[0]} rows × {df.shape[1]} cols)")

    # Clean: drop any nulls (should be zero), save clean version
    df_clean = df.dropna()
    clean_path = os.path.join(processed_dir, "patients_clean.csv")
    df_clean.to_csv(clean_path, index=False)
    print(f"[✓] Clean data saved: {clean_path} ({df_clean.shape[0]} rows × {df_clean.shape[1]} cols)")
    print(f"[✓] Null values: {df_clean.isnull().sum().sum()}")
    print(f"\nColumn list ({len(df_clean.columns)}):")
    for col in df_clean.columns:
        print(f"  - {col}: {df_clean[col].dtype}")
