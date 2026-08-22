from typing import Optional, List, Dict, Any
from sqlalchemy.orm import Session
from sqlalchemy import func, desc

from app.models.patient import Patient
from app.models.assessment import Assessment, RiskLevel
from app.schemas.assessment import AssessmentCreate
from app.services.prediction_service import PredictionService


class AssessmentService:

    @staticmethod
    def create_assessment(
        db: Session,
        patient_id: int,
        assessment_in: AssessmentCreate
    ) -> Assessment:
        patient = db.query(Patient).filter(Patient.id == patient_id).first()
        if not patient:
            raise ValueError(f"Patient with ID {patient_id} does not exist.")

        # ML Prediction
        prediction_result = PredictionService.predict_risk(assessment_in)

        assessment = Assessment(
            patient_id=patient_id,
            age=assessment_in.age,
            heart_rate=assessment_in.heart_rate,
            systolic_bp=assessment_in.systolic_bp,
            diastolic_bp=assessment_in.diastolic_bp,
            temperature=assessment_in.temperature,
            oxygen_saturation=assessment_in.oxygen_saturation,
            respiratory_rate=assessment_in.respiratory_rate,
            chest_pain=assessment_in.chest_pain,
            shortness_of_breath=assessment_in.shortness_of_breath,
            dizziness=assessment_in.dizziness,
            confusion=assessment_in.confusion,
            fatigue=assessment_in.fatigue,
            predicted_risk=prediction_result.predicted_risk,
            prediction_probability=prediction_result.prediction_probability,
            model_version=prediction_result.model_version
        )
        db.add(assessment)
        db.commit()
        db.refresh(assessment)
        return assessment

    @staticmethod
    def get_assessment(db: Session, assessment_id: int) -> Optional[Assessment]:
        return db.query(Assessment).filter(Assessment.id == assessment_id).first()

    @staticmethod
    def get_patient_assessments(
        db: Session,
        patient_id: int,
        skip: int = 0,
        limit: int = 50
    ) -> List[Assessment]:
        return (
            db.query(Assessment)
            .filter(Assessment.patient_id == patient_id)
            .order_by(desc(Assessment.assessment_timestamp))
            .offset(skip)
            .limit(limit)
            .all()
        )

    @staticmethod
    def get_risk_distribution(db: Session) -> Dict[str, int]:
        results = (
            db.query(Assessment.predicted_risk, func.count(Assessment.id))
            .group_by(Assessment.predicted_risk)
            .all()
        )
        counts = {"LOW": 0, "MEDIUM": 0, "HIGH": 0}
        for risk, count in results:
            if risk:
                risk_str = risk.value if hasattr(risk, 'value') else str(risk)
                counts[risk_str] = count
        return counts

    @staticmethod
    def get_high_risk_patients(db: Session) -> List[Dict[str, Any]]:
        """
        Returns patients whose latest assessment is classified as HIGH risk.
        """
        # Subquery for latest assessment timestamp per patient
        subquery = (
            db.query(
                Assessment.patient_id,
                func.max(Assessment.assessment_timestamp).label("max_ts")
            )
            .group_by(Assessment.patient_id)
            .subquery()
        )

        high_risk_records = (
            db.query(Assessment, Patient)
            .join(Patient, Assessment.patient_id == Patient.id)
            .join(
                subquery,
                (Assessment.patient_id == subquery.c.patient_id) &
                (Assessment.assessment_timestamp == subquery.c.max_ts)
            )
            .filter(Assessment.predicted_risk == RiskLevel.HIGH)
            .order_by(desc(Assessment.assessment_timestamp))
            .all()
        )

        output = []
        for assessment, patient in high_risk_records:
            output.append({
                "patient_id": patient.id,
                "patient_code": patient.patient_code,
                "full_name": patient.full_name,
                "gender": patient.gender,
                "assessment_id": assessment.id,
                "assessment_timestamp": assessment.assessment_timestamp,
                "predicted_risk": assessment.predicted_risk,
                "prediction_probability": assessment.prediction_probability,
                "oxygen_saturation": assessment.oxygen_saturation,
                "heart_rate": assessment.heart_rate,
                "systolic_bp": assessment.systolic_bp,
                "diastolic_bp": assessment.diastolic_bp
            })
        return output

    @staticmethod
    def get_assessment_summary(db: Session) -> Dict[str, Any]:
        total_assessments = db.query(func.count(Assessment.id)).scalar() or 0
        total_patients = db.query(func.count(Patient.id)).scalar() or 0
        
        if total_assessments == 0:
            return {
                "total_assessments": 0,
                "total_patients": total_patients,
                "average_age": 0.0,
                "average_heart_rate": 0.0,
                "average_systolic_bp": 0.0,
                "average_oxygen_saturation": 0.0,
                "high_risk_count": 0,
                "high_risk_ratio": 0.0
            }

        avg_vitals = db.query(
            func.avg(Assessment.age),
            func.avg(Assessment.heart_rate),
            func.avg(Assessment.systolic_bp),
            func.avg(Assessment.oxygen_saturation)
        ).first()

        high_risk_count = db.query(func.count(Assessment.id)).filter(
            Assessment.predicted_risk == RiskLevel.HIGH
        ).scalar() or 0

        return {
            "total_assessments": total_assessments,
            "total_patients": total_patients,
            "average_age": round(float(avg_vitals[0] or 0), 1),
            "average_heart_rate": round(float(avg_vitals[1] or 0), 1),
            "average_systolic_bp": round(float(avg_vitals[2] or 0), 1),
            "average_oxygen_saturation": round(float(avg_vitals[3] or 0), 1),
            "high_risk_count": high_risk_count,
            "high_risk_ratio": round(high_risk_count / total_assessments, 4)
        }
