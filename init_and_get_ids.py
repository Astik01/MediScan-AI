#!/usr/bin/env python3
"""
Initialize database and get all patient IDs
"""

import sys
import os
sys.path.append(os.path.join(os.path.dirname(__file__), 'backend'))

from database import engine, Base
from models import Patient
from database import get_db

def init_database():
    """Create database tables"""
    Base.metadata.create_all(bind=engine)
    print("Database tables created successfully!")

def get_all_patient_ids():
    """Get all patient IDs from the database"""
    db = next(get_db())
    try:
        patients = db.query(Patient).all()
        patient_ids = [patient.patient_id for patient in patients]
        
        print(f"Total Patients: {len(patient_ids)}")
        print("\nPatient IDs:")
        print("=" * 50)
        
        if patient_ids:
            for i, patient_id in enumerate(patient_ids, 1):
                print(f"{i:3d}. {patient_id}")
        else:
            print("No patients found in database")
        
        print("=" * 50)
        print(f"\nFound {len(patient_ids)} patient IDs")
        
        return patient_ids
    except Exception as e:
        print(f"Error: {e}")
        return []
    finally:
        db.close()

if __name__ == "__main__":
    print("Initializing database...")
    init_database()
    print("\nGetting patient IDs...")
    get_all_patient_ids()
