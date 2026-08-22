from typing import Any, Dict, List
import pandas as pd
import numpy as np

FEATURE_NAMES: List[str] = [
    "age",
    "heart_rate",
    "systolic_bp",
    "diastolic_bp",
    "temperature",
    "oxygen_saturation",
    "respiratory_rate",
    "chest_pain",
    "shortness_of_breath",
    "dizziness",
    "confusion",
    "fatigue"
]

RISK_LABELS: List[str] = ["LOW", "MEDIUM", "HIGH"]


def extract_features_df(vitals_data: Dict[str, Any]) -> pd.DataFrame:
    """
    Extracts features from a dictionary or schema object into a DataFrame
    guaranteeing strict feature column ordering.
    """
    record = {}
    for feature in FEATURE_NAMES:
        val = vitals_data.get(feature)
        if isinstance(val, bool):
            record[feature] = int(val)
        else:
            record[feature] = val
            
    df = pd.DataFrame([record], columns=FEATURE_NAMES)
    return df
