from fastapi import APIRouter, Depends, HTTPException, status

from app.models.user import User
from app.schemas.assessment import PredictionInput, PredictionResponse
from app.services.prediction_service import PredictionService
from app.ml.predict import MLModelNotFoundError
from app.api.deps import require_staff_or_above

router = APIRouter(prefix="/predictions", tags=["Predictions"])


@router.post(
    "",
    response_model=PredictionResponse,
    summary="Stateless ML patient triage risk evaluation"
)
def predict_triage_risk(
    prediction_in: PredictionInput,
    current_user: User = Depends(require_staff_or_above)
):
    try:
        return PredictionService.predict_risk(prediction_in)
    except MLModelNotFoundError as e:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=str(e)
        )
