import math
from typing import Optional, List
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models.user import User
from app.schemas.patient import (
    PatientCreate,
    PatientUpdate,
    PatientResponse,
    PaginatedPatientsResponse
)
from app.schemas.assessment import RiskHistoryItem, VitalsBase
from app.services.patient_service import PatientService
from app.services.assessment_service import AssessmentService
from app.api.deps import require_staff_or_above, require_doctor_or_admin

router = APIRouter(prefix="/patients", tags=["Patients"])


@router.post(
    "",
    response_model=PatientResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Create a new patient record"
)
def create_patient(
    patient_in: PatientCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_staff_or_above)
):
    try:
        return PatientService.create_patient(db, patient_in)
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )


@router.get(
    "",
    response_model=PaginatedPatientsResponse,
    summary="List patients with pagination and search"
)
def get_patients(
    page: int = Query(1, ge=1, description="Page number"),
    limit: int = Query(10, ge=1, le=100, description="Items per page"),
    search: Optional[str] = Query(None, description="Search by patient code or name"),
    db: Session = Depends(get_db),
    current_user: User = Depends(require_staff_or_above)
):
    skip = (page - 1) * limit
    patients, total = PatientService.get_patients(db, skip=skip, limit=limit, search=search)
    pages = math.ceil(total / limit) if total > 0 else 1
    
    return PaginatedPatientsResponse(
        items=patients,
        total=total,
        page=page,
        limit=limit,
        pages=pages
    )


@router.get(
    "/{patient_id}",
    response_model=PatientResponse,
    summary="Get patient profile by ID"
)
def get_patient(
    patient_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_staff_or_above)
):
    patient = PatientService.get_patient(db, patient_id)
    if not patient:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Patient with ID {patient_id} not found."
        )
    return patient


@router.put(
    "/{patient_id}",
    response_model=PatientResponse,
    summary="Update patient information"
)
def update_patient(
    patient_id: int,
    patient_in: PatientUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_staff_or_above)
):
    patient = PatientService.update_patient(db, patient_id, patient_in)
    if not patient:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Patient with ID {patient_id} not found."
        )
    return patient


@router.delete(
    "/{patient_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    summary="Delete a patient record"
)
def delete_patient(
    patient_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_doctor_or_admin)
):
    success = PatientService.delete_patient(db, patient_id)
    if not success:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Patient with ID {patient_id} not found."
        )
    return None


@router.get(
    "/{patient_id}/risk-history",
    response_model=List[RiskHistoryItem],
    summary="Get longitudinal risk prediction history for a patient"
)
def get_patient_risk_history(
    patient_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_staff_or_above)
):
    patient = PatientService.get_patient(db, patient_id)
    if not patient:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Patient with ID {patient_id} not found."
        )

    assessments = AssessmentService.get_patient_assessments(db, patient_id, limit=100)
    
    history_items = []
    for a in assessments:
        vitals = VitalsBase(
            age=a.age,
            heart_rate=a.heart_rate,
            systolic_bp=a.systolic_bp,
            diastolic_bp=a.diastolic_bp,
            temperature=a.temperature,
            oxygen_saturation=a.oxygen_saturation,
            respiratory_rate=a.respiratory_rate,
            chest_pain=a.chest_pain,
            shortness_of_breath=a.shortness_of_breath,
            dizziness=a.dizziness,
            confusion=a.confusion,
            fatigue=a.fatigue
        )
        history_items.append(
            RiskHistoryItem(
                id=a.id,
                assessment_timestamp=a.assessment_timestamp,
                predicted_risk=a.predicted_risk,
                prediction_probability=a.prediction_probability,
                model_version=a.model_version,
                vitals=vitals
            )
        )
    return history_items


@router.get(
    "/{patient_id}/risk-explanation",
    response_model=dict,
    summary="Get XAI feature explanations and risk escalation analysis for latest patient assessment"
)
def get_patient_risk_explanation(
    patient_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_staff_or_above)
):
    patient = PatientService.get_patient(db, patient_id)
    if not patient:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Patient with ID {patient_id} not found."
        )

    assessments = AssessmentService.get_patient_assessments(db, patient_id, limit=2)
    if not assessments:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"No health assessments found for patient {patient_id}."
        )

    latest = assessments[0]
    previous = assessments[1] if len(assessments) > 1 else None

    # Helper to convert assessment ORM model to vitals dict
    def to_vitals_dict(a):
        return {
            "age": a.age,
            "heart_rate": a.heart_rate,
            "systolic_bp": a.systolic_bp,
            "diastolic_bp": a.diastolic_bp,
            "temperature": a.temperature,
            "oxygen_saturation": a.oxygen_saturation,
            "respiratory_rate": a.respiratory_rate,
            "chest_pain": a.chest_pain,
            "shortness_of_breath": a.shortness_of_breath,
            "dizziness": a.dizziness,
            "confusion": a.confusion,
            "fatigue": a.fatigue,
            "predicted_risk": a.predicted_risk,
            "prediction_probability": a.prediction_probability,
        }

    latest_dict = to_vitals_dict(latest)
    prev_dict = to_vitals_dict(previous) if previous else None

    # Compute SHAP Explainable AI contributions
    from app.ml.explain import xai_explainer
    from app.services.risk_escalation import risk_escalation_service
    from app.schemas.assessment import MEDICAL_DISCLAIMER

    explanation = xai_explainer.explain_prediction(latest_dict, latest.predicted_risk.value)

    # Compute Risk Escalation & Significant Vital Sign Changes
    escalation_detail, significant_changes = risk_escalation_service.evaluate_escalation(
        latest_dict, prev_dict
    )

    current_prediction_payload = {
        "risk_level": latest.predicted_risk,
        "probability": latest.prediction_probability,
        "assessment_id": latest.id,
        "timestamp": latest.assessment_timestamp,
    }

    previous_prediction_payload = {
        "risk_level": previous.predicted_risk,
        "probability": previous.prediction_probability,
        "assessment_id": previous.id,
        "timestamp": previous.assessment_timestamp,
    } if previous else None

    return {
        "patient_id": patient.id,
        "patient_code": patient.patient_code,
        "full_name": patient.full_name,
        "assessment_id": latest.id,
        "assessment_timestamp": latest.assessment_timestamp,
        "model_version": latest.model_version,
        "disclaimer": MEDICAL_DISCLAIMER,
        "current_prediction": current_prediction_payload,
        "previous_prediction": previous_prediction_payload,
        "risk_escalation": escalation_detail,
        "significant_changes": significant_changes,
        "explanation": explanation,
    }

