from typing import Dict, Any, List
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models.user import User
from app.services.assessment_service import AssessmentService
from app.api.deps import require_doctor_or_admin

router = APIRouter(prefix="/analytics", tags=["Analytics"])


@router.get(
    "/risk-distribution",
    response_model=Dict[str, int],
    summary="Get count distribution of assessment risk levels"
)
def get_risk_distribution(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_doctor_or_admin)
):
    return AssessmentService.get_risk_distribution(db)


@router.get(
    "/high-risk-patients",
    response_model=List[Dict[str, Any]],
    summary="List patients with current HIGH risk triage assessments"
)
def get_high_risk_patients(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_doctor_or_admin)
):
    return AssessmentService.get_high_risk_patients(db)


@router.get(
    "/assessment-summary",
    response_model=Dict[str, Any],
    summary="Get aggregate population clinical statistics and summary metrics"
)
def get_assessment_summary(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_doctor_or_admin)
):
    return AssessmentService.get_assessment_summary(db)
