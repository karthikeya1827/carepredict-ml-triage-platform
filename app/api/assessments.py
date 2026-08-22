from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models.user import User
from app.schemas.assessment import AssessmentCreate, AssessmentResponse
from app.services.assessment_service import AssessmentService
from app.services.patient_service import PatientService
from app.ml.predict import MLModelNotFoundError
from app.api.deps import require_staff_or_above

router = APIRouter(tags=["Assessments"])


@router.post(
    "/patients/{patient_id}/assessments",
    response_model=AssessmentResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Submit a patient health assessment and generate ML risk prediction"
)
def create_patient_assessment(
    patient_id: int,
    assessment_in: AssessmentCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_staff_or_above)
):
    patient = PatientService.get_patient(db, patient_id)
    if not patient:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Patient with ID {patient_id} not found."
        )

    try:
        assessment = AssessmentService.create_assessment(db, patient_id, assessment_in)
        return assessment
    except MLModelNotFoundError as e:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=str(e)
        )
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )


@router.get(
    "/patients/{patient_id}/assessments",
    response_model=List[AssessmentResponse],
    summary="Get all assessments for a specific patient"
)
def get_patient_assessments(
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

    return AssessmentService.get_patient_assessments(db, patient_id)


@router.get(
    "/assessments/{assessment_id}",
    response_model=AssessmentResponse,
    summary="Get detailed assessment record by assessment ID"
)
def get_assessment_by_id(
    assessment_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_staff_or_above)
):
    assessment = AssessmentService.get_assessment(db, assessment_id)
    if not assessment:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Assessment with ID {assessment_id} not found."
        )

    return assessment
