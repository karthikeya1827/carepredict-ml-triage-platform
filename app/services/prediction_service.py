from typing import Dict, Any
from app.ml.predict import prediction_engine, MLModelNotFoundError
from app.ml.explain import xai_explainer
from app.schemas.assessment import PredictionInput, PredictionResponse, MEDICAL_DISCLAIMER


class PredictionService:

    @staticmethod
    def predict_risk(prediction_input: PredictionInput) -> PredictionResponse:
        vitals_dict = prediction_input.model_dump()
        try:
            risk_level, probability, model_ver = prediction_engine.predict(vitals_dict)
            explanation = xai_explainer.explain_prediction(vitals_dict, risk_level.value)
        except MLModelNotFoundError as e:
            raise e
        except Exception as ex:
            # If XAI fails, return prediction safely without breaking API
            explanation = None
            
        return PredictionResponse(
            predicted_risk=risk_level,
            prediction_probability=probability,
            model_version=model_ver,
            disclaimer=MEDICAL_DISCLAIMER,
            explanation=explanation
        )
