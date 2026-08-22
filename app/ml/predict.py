import os
import joblib
from typing import Dict, Any, Tuple
import numpy as np

from app.core.config import settings
from app.ml.preprocessing import extract_features_df, RISK_LABELS
from app.models.assessment import RiskLevel


class MLModelNotFoundError(Exception):
    """Raised when the ML model artifact is missing or has not been trained yet."""
    pass


class PredictionEngine:
    _instance = None

    def __init__(self):
        self.model = None
        self.scaler = None
        self.model_version = settings.MODEL_VERSION
        self.load_artifacts()

    @classmethod
    def get_instance(cls):
        if cls._instance is None:
            cls._instance = cls()
        return cls._instance

    def load_artifacts(self):
        if os.path.exists(settings.MODEL_PATH) and os.path.exists(settings.SCALER_PATH):
            try:
                self.model = joblib.load(settings.MODEL_PATH)
                self.scaler = joblib.load(settings.SCALER_PATH)
            except Exception as e:
                print(f"Warning: Failed to load ML model artifacts: {e}")
                self.model = None
                self.scaler = None
        else:
            self.model = None
            self.scaler = None

    def predict(self, vitals_data: Dict[str, Any]) -> Tuple[RiskLevel, float, str]:
        if self.model is None or self.scaler is None:
            # Try reloading once
            self.load_artifacts()
            if self.model is None or self.scaler is None:
                raise MLModelNotFoundError(
                    "ML model artifacts have not been trained yet. Please run 'python -m app.ml.train' first."
                )

        df_features = extract_features_df(vitals_data)
        scaled_features = self.scaler.transform(df_features)

        predicted_class = self.model.predict(scaled_features)[0]
        
        # Calculate confidence probability
        if hasattr(self.model, "predict_proba"):
            probabilities = self.model.predict_proba(scaled_features)[0]
            # Match predicted class index
            class_index = list(self.model.classes_).index(predicted_class)
            probability = float(probabilities[class_index])
        else:
            probability = 1.0

        # Map to RiskLevel enum
        risk_level = RiskLevel(predicted_class)
        return risk_level, round(probability, 4), self.model_version


prediction_engine = PredictionEngine()
