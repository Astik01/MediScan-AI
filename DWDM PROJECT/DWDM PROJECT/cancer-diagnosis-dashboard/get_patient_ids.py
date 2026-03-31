#!/usr/bin/env python3
"""
Script to get all patient IDs from the database
"""

import sys
import os
sys.path.append(os.path.join(os.path.dirname(__file__), 'backend'))

from database import get_db
from models import Patient

def get_all_patient_ids():
    """Get all patient IDs from the database"""
    db = next(get_db())
    try:
        patients = db.query(Patient).all()
        patient_ids = [patient.patient_id for patient in patients]
        
        print(f"Total Patients: {len(patient_ids)}")
        print("\nPatient IDs:")
        print("=" * 50)
        
        for i, patient_id in enumerate(patient_ids, 1):
            print(f"{i:3d}. {patient_id}")
        
        print("=" * 50)
        print(f"\nFound {len(patient_ids)} patient IDs")
        
        return patient_ids
    except Exception as e:
        print(f"Error: {e}")
        return []
    finally:
        db.close()

if __name__ == "__main__":
    get_all_patient_ids()
