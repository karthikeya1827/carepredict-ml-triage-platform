from typing import Optional, List, Tuple
from sqlalchemy.orm import Session
from sqlalchemy import or_, func

from app.models.patient import Patient
from app.schemas.patient import PatientCreate, PatientUpdate


class PatientService:

    @staticmethod
    def create_patient(db: Session, patient_in: PatientCreate) -> Patient:
        existing = db.query(Patient).filter(Patient.patient_code == patient_in.patient_code).first()
        if existing:
            raise ValueError(f"Patient with code '{patient_in.patient_code}' already exists.")
        
        patient = Patient(
            patient_code=patient_in.patient_code,
            full_name=patient_in.full_name,
            date_of_birth=patient_in.date_of_birth,
            gender=patient_in.gender,
            phone=patient_in.phone
        )
        db.add(patient)
        db.commit()
        db.refresh(patient)
        return patient

    @staticmethod
    def get_patient(db: Session, patient_id: int) -> Optional[Patient]:
        return db.query(Patient).filter(Patient.id == patient_id).first()

    @staticmethod
    def get_patient_by_code(db: Session, patient_code: str) -> Optional[Patient]:
        return db.query(Patient).filter(Patient.patient_code == patient_code).first()

    @staticmethod
    def get_patients(
        db: Session,
        skip: int = 0,
        limit: int = 10,
        search: Optional[str] = None
    ) -> Tuple[List[Patient], int]:
        query = db.query(Patient)
        if search:
            search_pattern = f"%{search}%"
            query = query.filter(
                or_(
                    Patient.patient_code.ilike(search_pattern),
                    Patient.full_name.ilike(search_pattern)
                )
            )
        
        total = query.count()
        patients = query.order_by(Patient.created_at.desc()).offset(skip).limit(limit).all()
        return patients, total

    @staticmethod
    def update_patient(db: Session, patient_id: int, patient_in: PatientUpdate) -> Optional[Patient]:
        patient = db.query(Patient).filter(Patient.id == patient_id).first()
        if not patient:
            return None
        
        update_data = patient_in.model_dump(exclude_unset=True)
        for field, value in update_data.items():
            setattr(patient, field, value)
            
        db.commit()
        db.refresh(patient)
        return patient

    @staticmethod
    def delete_patient(db: Session, patient_id: int) -> bool:
        patient = db.query(Patient).filter(Patient.id == patient_id).first()
        if not patient:
            return False
        
        db.delete(patient)
        db.commit()
        return True
