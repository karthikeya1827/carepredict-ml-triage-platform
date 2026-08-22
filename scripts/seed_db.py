import os
import sys
from datetime import date, datetime, timezone, timedelta

# Add root directory to python path
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app.core.database import SessionLocal, engine, Base
from app.core.security import get_password_hash
from app.models.user import User, UserRole
from app.models.patient import Patient
from app.models.assessment import Assessment, RiskLevel
from app.core.config import settings


def seed_database():
    print("=" * 60)
    print("CarePredict Database Seeding")
    print("=" * 60)

    # Ensure tables exist
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()

    try:
        # 1. Seed Users
        print("\n[1/3] Seeding User Accounts...")
        users_data = [
            {
                "full_name": "System Administrator",
                "email": "admin@carepredict.org",
                "password": "Admin123!",
                "role": UserRole.ADMIN
            },
            {
                "full_name": "Dr. Gregory House",
                "email": "dr.house@carepredict.org",
                "password": "Doctor123!",
                "role": UserRole.DOCTOR
            },
            {
                "full_name": "Nurse Joy",
                "email": "nurse.joy@carepredict.org",
                "password": "Staff123!",
                "role": UserRole.STAFF
            }
        ]

        created_users = []
        for u_data in users_data:
            existing = db.query(User).filter(User.email == u_data["email"]).first()
            if not existing:
                user = User(
                    full_name=u_data["full_name"],
                    email=u_data["email"],
                    hashed_password=get_password_hash(u_data["password"]),
                    role=u_data["role"],
                    is_active=True
                )
                db.add(user)
                created_users.append(u_data['email'])
            else:
                print(f"User '{u_data['email']}' already exists.")
        
        db.commit()
        print(f"Seeded users: {created_users}")

        # 2. Seed Patients
        print("\n[2/3] Seeding Demo Patients...")
        patients_data = [
            {
                "patient_code": "PAT-10001",
                "full_name": "Robert Paulson",
                "date_of_birth": date(1975, 4, 12),
                "gender": "Male",
                "phone": "+1-555-0101"
            },
            {
                "patient_code": "PAT-10002",
                "full_name": "Eleanor Vance",
                "date_of_birth": date(1952, 11, 23),
                "gender": "Female",
                "phone": "+1-555-0102"
            },
            {
                "patient_code": "PAT-10003",
                "full_name": "Marcus Aurelius",
                "date_of_birth": date(1988, 8, 30),
                "gender": "Male",
                "phone": "+1-555-0103"
            },
            {
                "patient_code": "PAT-10004",
                "full_name": "Sophia Loren",
                "date_of_birth": date(1964, 1, 15),
                "gender": "Female",
                "phone": "+1-555-0104"
            }
        ]

        patient_objs = {}
        for p_data in patients_data:
            existing = db.query(Patient).filter(Patient.patient_code == p_data["patient_code"]).first()
            if not existing:
                patient = Patient(**p_data)
                db.add(patient)
                db.flush()
                patient_objs[p_data["patient_code"]] = patient
            else:
                patient_objs[p_data["patient_code"]] = existing

        db.commit()
        print(f"Seeded patients: {list(patient_objs.keys())}")

        # 3. Seed Assessments
        print("\n[3/3] Seeding Initial Health Assessments & Risk Records...")
        now = datetime.now(timezone.utc)
        
        assessments_data = [
            # Patient 1: High Risk Assessment
            {
                "patient_id": patient_objs["PAT-10001"].id,
                "age": 49,
                "heart_rate": 128,
                "systolic_bp": 172,
                "diastolic_bp": 102,
                "temperature": 38.8,
                "oxygen_saturation": 88.5,
                "respiratory_rate": 28,
                "chest_pain": True,
                "shortness_of_breath": True,
                "dizziness": True,
                "confusion": False,
                "fatigue": True,
                "assessment_timestamp": now - timedelta(hours=2),
                "predicted_risk": RiskLevel.HIGH,
                "prediction_probability": 0.94,
                "model_version": settings.MODEL_VERSION
            },
            # Patient 1: Previous Medium Risk Assessment
            {
                "patient_id": patient_objs["PAT-10001"].id,
                "age": 49,
                "heart_rate": 105,
                "systolic_bp": 145,
                "diastolic_bp": 92,
                "temperature": 37.8,
                "oxygen_saturation": 93.0,
                "respiratory_rate": 22,
                "chest_pain": False,
                "shortness_of_breath": True,
                "dizziness": False,
                "confusion": False,
                "fatigue": True,
                "assessment_timestamp": now - timedelta(days=2),
                "predicted_risk": RiskLevel.MEDIUM,
                "prediction_probability": 0.78,
                "model_version": settings.MODEL_VERSION
            },
            # Patient 2: High Risk Assessment (Elderly)
            {
                "patient_id": patient_objs["PAT-10002"].id,
                "age": 72,
                "heart_rate": 115,
                "systolic_bp": 165,
                "diastolic_bp": 98,
                "temperature": 39.2,
                "oxygen_saturation": 89.0,
                "respiratory_rate": 30,
                "chest_pain": False,
                "shortness_of_breath": True,
                "dizziness": True,
                "confusion": True,
                "fatigue": True,
                "assessment_timestamp": now - timedelta(hours=5),
                "predicted_risk": RiskLevel.HIGH,
                "prediction_probability": 0.96,
                "model_version": settings.MODEL_VERSION
            },
            # Patient 3: Low Risk Assessment
            {
                "patient_id": patient_objs["PAT-10003"].id,
                "age": 36,
                "heart_rate": 72,
                "systolic_bp": 118,
                "diastolic_bp": 76,
                "temperature": 36.8,
                "oxygen_saturation": 98.5,
                "respiratory_rate": 16,
                "chest_pain": False,
                "shortness_of_breath": False,
                "dizziness": False,
                "confusion": False,
                "fatigue": False,
                "assessment_timestamp": now - timedelta(hours=12),
                "predicted_risk": RiskLevel.LOW,
                "prediction_probability": 0.98,
                "model_version": settings.MODEL_VERSION
            },
            # Patient 4: Medium Risk Assessment
            {
                "patient_id": patient_objs["PAT-10004"].id,
                "age": 60,
                "heart_rate": 94,
                "systolic_bp": 138,
                "diastolic_bp": 88,
                "temperature": 38.1,
                "oxygen_saturation": 94.5,
                "respiratory_rate": 20,
                "chest_pain": False,
                "shortness_of_breath": False,
                "dizziness": True,
                "confusion": False,
                "fatigue": True,
                "assessment_timestamp": now - timedelta(hours=1),
                "predicted_risk": RiskLevel.MEDIUM,
                "prediction_probability": 0.82,
                "model_version": settings.MODEL_VERSION
            }
        ]

        count = 0
        for a_data in assessments_data:
            existing = db.query(Assessment).filter(
                Assessment.patient_id == a_data["patient_id"],
                Assessment.assessment_timestamp == a_data["assessment_timestamp"]
            ).first()
            if not existing:
                assessment = Assessment(**a_data)
                db.add(assessment)
                count += 1

        db.commit()
        print(f"Seeded {count} health assessment records.")

        print("\n" + "=" * 60)
        print("SEEDING COMPLETE SUCCESSFULLY")
        print("=" * 60)
        print("Default Test Accounts:")
        print("1. Admin:  admin@carepredict.org    / Admin123!")
        print("2. Doctor: dr.house@carepredict.org / Doctor123!")
        print("3. Staff:  nurse.joy@carepredict.org  / Staff123!")

    except Exception as e:
        db.rollback()
        print(f"Error during seeding: {e}")
        raise e
    finally:
        db.close()


if __name__ == "__main__":
    seed_database()
