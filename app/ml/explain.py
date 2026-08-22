import logging
from typing import Any, Dict, List, Optional
import numpy as np
import shap

from app.ml.predict import prediction_engine, MLModelNotFoundError
from app.ml.preprocessing import FEATURE_NAMES, extract_features_df

logger = logging.getLogger(__name__)

FEATURE_DISPLAY_NAMES: Dict[str, str] = {
    "oxygen_saturation": "Oxygen Saturation (SpO₂)",
    "heart_rate": "Heart Rate",
    "systolic_bp": "Systolic Blood Pressure",
    "diastolic_bp": "Diastolic Blood Pressure",
    "temperature": "Body Temperature",
    "respiratory_rate": "Respiratory Rate",
    "age": "Patient Age",
    "chest_pain": "Chest Pain Symptom",
    "shortness_of_breath": "Shortness of Breath",
    "dizziness": "Dizziness",
    "confusion": "Altered Mental State / Confusion",
    "fatigue": "Severe Fatigue",
}


class XAIExplainer:
    """
    Explainable AI Engine using SHAP (SHapley Additive exPlanations)
    for Random Forest triage predictions.
    """
    _explainer = None

    def __init__(self):
        self._init_explainer()

    def _init_explainer(self):
        if prediction_engine.model is not None and self._explainer is None:
            try:
                # TreeExplainer for Random Forest
                self._explainer = shap.TreeExplainer(prediction_engine.model)
            except Exception as e:
                logger.warning(f"Failed to initialize SHAP TreeExplainer: {e}")
                self._explainer = None

    def explain_prediction(self, vitals_data: Dict[str, Any], predicted_class: str) -> List[Dict[str, Any]]:
        """
        Calculates feature contributions for a single vitals assessment.
        Returns a list of feature contributions ordered by impact magnitude.
        """
        if prediction_engine.model is None or prediction_engine.scaler is None:
            prediction_engine.load_artifacts()
            if prediction_engine.model is None:
                raise MLModelNotFoundError("Model not loaded for XAI explanation.")

        self._init_explainer()

        df_features = extract_features_df(vitals_data)
        scaled_features = prediction_engine.scaler.transform(df_features)

        # Get target class index (0 for LOW, 1 for MEDIUM, 2 for HIGH)
        classes_list = list(prediction_engine.model.classes_)
        target_idx = classes_list.index(predicted_class) if predicted_class in classes_list else 0

        feature_contributions = []

        if self._explainer is not None:
            try:
                shap_values = self._explainer.shap_values(scaled_features)
                
                # Check SHAP output format (multiclass returns 3D array or list of 2D arrays)
                if isinstance(shap_values, list):
                    # List of arrays per class: shap_values[class_idx][sample_idx, feature_idx]
                    sample_shap = shap_values[target_idx][0]
                elif isinstance(shap_values, np.ndarray) and len(shap_values.shape) == 3:
                    # 3D array: [sample_idx, feature_idx, class_idx]
                    sample_shap = shap_values[0, :, target_idx]
                else:
                    sample_shap = shap_values[0]

                # Convert to Python floats
                sample_shap = [float(v) for v in sample_shap]
            except Exception as e:
                logger.warning(f"SHAP evaluation error: {e}. Fallback to feature importance weighting.")
                sample_shap = self._fallback_feature_weights(scaled_features, target_idx)
        else:
            sample_shap = self._fallback_feature_weights(scaled_features, target_idx)

        # Determine relative impact threshold scaling
        abs_shap = [abs(val) for val in sample_shap]
        max_shap = max(abs_shap) if abs_shap and max(abs_shap) > 0 else 1.0

        for i, feature_name in enumerate(FEATURE_NAMES):
            val = vitals_data.get(feature_name)
            if isinstance(val, bool):
                raw_val = 1 if val else 0
            else:
                raw_val = val

            shap_val = sample_shap[i]
            abs_val = abs(shap_val)

            # Assign impact tier
            ratio = abs_val / max_shap
            if ratio >= 0.6:
                impact = "high"
            elif ratio >= 0.25:
                impact = "medium"
            else:
                impact = "low"

            # Assign direction
            if shap_val > 0.001:
                direction = "increases_risk"
            elif shap_val < -0.001:
                direction = "decreases_risk"
            else:
                direction = "neutral"

            display_name = FEATURE_DISPLAY_NAMES.get(feature_name, feature_name)
            description = self._generate_human_description(display_name, raw_val, impact, direction)

            feature_contributions.append({
                "feature": feature_name,
                "display_name": display_name,
                "value": raw_val,
                "shap_value": round(shap_val, 4),
                "impact": impact,
                "direction": direction,
                "description": description,
            })

        # Sort by absolute SHAP magnitude descending
        feature_contributions.sort(key=lambda x: abs(x["shap_value"]), reverse=True)
        return feature_contributions

    def _fallback_feature_weights(self, scaled_features: np.ndarray, target_idx: int) -> List[float]:
        """Fallback Tree feature importance multiplied by scaled sample deviation."""
        importances = prediction_engine.model.feature_importances_
        sample = scaled_features[0]
        # Element-wise contribution estimate
        contributions = sample * importances
        return [float(c) for c in contributions]

    def _generate_human_description(self, display_name: str, value: Any, impact: str, direction: str) -> str:
        """Generates clear, clinical-support text avoiding causal wording."""
        val_str = f"{value}"
        if direction == "increases_risk":
            if impact == "high":
                return f"{display_name} ({val_str}) was a primary factor associated with the elevated risk prediction."
            elif impact == "medium":
                return f"{display_name} ({val_str}) contributed moderately toward increased triage risk."
            else:
                return f"{display_name} ({val_str}) showed a slight association with higher risk."
        elif direction == "decreases_risk":
            if impact == "high":
                return f"{display_name} ({val_str}) strongly favored a lower triage risk classification."
            else:
                return f"{display_name} ({val_str}) contributed to stabilizing the risk prediction."
        else:
            return f"{display_name} ({val_str}) remained within neutral contribution bounds."


xai_explainer = XAIExplainer()
