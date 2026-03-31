#!/usr/bin/env python3
"""
Import sample patient data and get all patient IDs
"""

import sys
import os
import csv
sys.path.append(os.path.join(os.path.dirname(__file__), 'backend'))

from database import engine, Base
from models import Patient
from database import get_db

def init_database():
    """Create database tables"""
    Base.metadata.create_all(bind=engine)
    print("Database tables created successfully!")

def import_sample_data():
    """Import sample patient data from CSV"""
    csv_path = os.path.join(os.path.dirname(__file__), 'data', 'processed', 'patients_clean.csv')
    
    db = next(get_db())
    try:
        with open(csv_path, 'r', encoding='utf-8') as file:
            reader = csv.DictReader(file)
            
            for row in reader:
                # Check if patient already exists
                existing = db.query(Patient).filter(Patient.patient_id == row['patient_id']).first()
                if existing:
                    print(f"Patient {row['patient_id']} already exists, skipping...")
                    continue
                
                # Create new patient
                patient = Patient(
                    patient_id=row['patient_id'],
                    name=row['name'],
                    age=int(row['age']),
                    gender=row['gender'],
                    ward=row['ward'],
                    assigned_doctor=row['assigned_doctor'],
                    admission_date=row['admission_date'],
                    cancer_type=row['cancer_type'],
                    cancer_stage=row['cancer_stage'],
                    risk_level=row['risk_level'],
                    ai_confidence=float(row['ai_confidence']),
                    doctor_override=int(row['doctor_override']),
                    dicom_modality=row['dicom_modality'],
                    dicom_body_part=row['dicom_body_part'],
                    dicom_slice_thickness=float(row['dicom_slice_thickness']),
                    dicom_pixel_spacing=float(row['dicom_pixel_spacing']),
                    dicom_kvp=int(row['dicom_kvp']),
                    dicom_exposure_time=int(row['dicom_exposure_time']),
                    scan_date=row['scan_date'],
                    radiomic_tumor_size_cm=float(row['radiomic_tumor_size_cm']),
                    radiomic_sphericity=float(row['radiomic_sphericity']),
                    radiomic_surface_area_cm2=float(row['radiomic_surface_area_cm2']),
                    radiomic_compactness=float(row['radiomic_compactness']),
                    radiomic_elongation=float(row['radiomic_elongation']),
                    radiomic_edge_irregularity=float(row['radiomic_edge_irregularity']),
                    radiomic_texture_entropy=float(row['radiomic_texture_entropy']),
                    radiomic_texture_contrast=float(row['radiomic_texture_contrast']),
                    radiomic_texture_homogeneity=float(row['radiomic_texture_homogeneity']),
                    radiomic_texture_correlation=float(row['radiomic_texture_correlation']),
                    radiomic_mean_intensity=float(row['radiomic_mean_intensity']),
                    radiomic_intensity_variance=float(row['radiomic_intensity_variance']),
                    radiomic_density_score=float(row['radiomic_density_score']),
                    radiomic_necrosis_ratio=float(row['radiomic_necrosis_ratio']),
                    radiomic_vascular_invasion=int(row['radiomic_vascular_invasion']),
                    radiomic_enhancement_ratio=float(row['radiomic_enhancement_ratio']),
                    lymph_node_involvement=int(row['lymph_node_involvement']),
                    metastasis_present=int(row['metastasis_present']),
                    biomarker_cea=float(row['biomarker_cea']),
                    biomarker_ca125=float(row['biomarker_ca125']),
                    biomarker_psa=float(row['biomarker_psa']),
                    prior_treatment=row['prior_treatment'],
                    family_history=int(row['family_history']),
                    smoking_history=int(row['smoking_history']),
                    bmi=float(row['bmi']),
                    comorbidities_count=int(row['comorbidities_count'])
                )
                
                db.add(patient)
                print(f"Imported patient: {row['patient_id']}")
        
        db.commit()
        print(f"\nSuccessfully imported sample data!")
        
    except Exception as e:
        print(f"Error importing data: {e}")
        db.rollback()
    finally:
        db.close()

def get_all_patient_ids():
    """Get all patient IDs from the database"""
    db = next(get_db())
    try:
        patients = db.query(Patient).all()
        patient_ids = [patient.patient_id for patient in patients]
        
        print(f"\nTotal Patients: {len(patient_ids)}")
        print("\nAll Patient IDs:")
        print("=" * 60)
        
        for i, patient_id in enumerate(patient_ids, 1):
            print(f"{i:3d}. {patient_id}")
        
        print("=" * 60)
        print(f"\nFound {len(patient_ids)} patient IDs in database")
        
        return patient_ids
    except Exception as e:
        print(f"Error: {e}")
        return []
    finally:
        db.close()

if __name__ == "__main__":
    print("Initializing database...")
    init_database()
    
    print("\nImporting sample patient data...")
    import_sample_data()
    
    print("\nGetting all patient IDs...")
    get_all_patient_ids()
