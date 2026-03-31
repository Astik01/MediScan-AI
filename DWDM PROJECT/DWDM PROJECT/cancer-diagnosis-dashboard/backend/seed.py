"""
MediScan AI — Database Seeder
Seeds the database from patients_clean.csv + creates demo doctor accounts.
"""

import os
import sys
import pandas as pd
from passlib.context import CryptContext
from dotenv import load_dotenv

load_dotenv()

from database import engine, SessionLocal, Base
from models import Patient, Doctor

pwd_context = CryptContext(schemes=["bcrypt_sha256"], deprecated="auto")


def seed_database():
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()

    patients_exist = db.query(Patient).count() > 0
    if patients_exist:
        print("[!] Patients already seeded. Skipping patient insertion.")
    else:
        csv_path = os.path.join(os.path.dirname(__file__), "..", "data", "processed", "patients_clean.csv")
        if not os.path.exists(csv_path):
            print(f"[✗] CSV not found: {csv_path}")
            sys.exit(1)

        df = pd.read_csv(csv_path)
        print(f"[1] Loading {len(df)} patients from CSV...")

        patients = []
        for _, row in df.iterrows():
            p = Patient(**row.to_dict())
            patients.append(p)

        db.add_all(patients)
        db.commit()
        print(f"[✓] {len(patients)} patients inserted")

    doctors_exist = db.query(Doctor).count() > 0
    if doctors_exist:
        print("[!] Doctors already seeded. Skipping doctor creation.")
    else:
        doctors = [
            {"username": "dr.patel", "password": "demo1234", "role": "oncologist"},
            {"username": "dr.kim", "password": "demo1234", "role": "oncologist"},
            {"username": "dr.nguyen", "password": "demo1234", "role": "radiologist"},
            {"username": "dr.garcia", "password": "demo1234", "role": "oncologist"},
            {"username": "admin", "password": "admin123", "role": "admin"},
        ]

        for doc in doctors:
            d = Doctor(username=doc["username"], hashed_password=pwd_context.hash(doc["password"]), role=doc["role"])
            db.add(d)

        db.commit()
        print(f"[✓] {len(doctors)} doctor accounts created")

    print("[✓] Database seeding complete!")
    db.close()


if __name__ == "__main__":
    seed_database()
