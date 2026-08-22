from datetime import datetime
from typing import Optional, List, Any, Dict
from pydantic import BaseModel, Field, model_validator, ConfigDict
from app.models.assessment import RiskLevel

MEDICAL_DISCLAIMER = "Decision-support / educational prediction only. Not a medical diagnosis or treatment recommendation."


class VitalsBase(BaseModel):
    age: int = Field(..., ge=0, le=120, description="Patient age in years", json_schema_extra={"example": 58})
    heart_rate: int = Field(..., ge=30, le=250, description="Heart rate in bpm", json_schema_extra={"example": 115})
    systolic_bp: int = Field(..., ge=50, le=250, description="Systolic blood pressure in mmHg", json_schema_extra={"example": 145})
    diastolic_bp: int = Field(..., ge=30, le=150, description="Diastolic blood pressure in mmHg", json_schema_extra={"example": 95})
    temperature: float = Field(..., ge=30.0, le=45.0, description="Body temperature in °C", json_schema_extra={"example": 38.5})
    oxygen_saturation: float = Field(..., ge=50.0, le=100.0, description="Oxygen saturation SpO2 percentage", json_schema_extra={"example": 92.0})
    respiratory_rate: int = Field(..., ge=5, le=60, description="Respiratory rate in breaths/min", json_schema_extra={"example": 24})
    
    chest_pain: bool = Field(default=False, description="Presence of chest pain", json_schema_extra={"example": True})
    shortness_of_breath: bool = Field(default=False, description="Presence of dyspnea / shortness of breath", json_schema_extra={"example": True})
    dizziness: bool = Field(default=False, description="Presence of dizziness or lightheadedness", json_schema_extra={"example": False})
    confusion: bool = Field(default=False, description="Presence of altered mental state or confusion", json_schema_extra={"example": False})
    fatigue: bool = Field(default=False, description="Presence of severe fatigue or malaise", json_schema_extra={"example": True})

    @model_validator(mode="after")
    def validate_blood_pressure(self):
        if self.systolic_bp <= self.diastolic_bp:
            raise ValueError(f"Systolic BP ({self.systolic_bp}) must be greater than Diastolic BP ({self.diastolic_bp}).")
        return self


class AssessmentCreate(VitalsBase):
    pass


class PredictionInput(VitalsBase):
    pass


# XAI Feature Contribution Schema
class FeatureContribution(BaseModel):
    feature: str
    display_name: str
    value: Any
    shap_value: float
    impact: str  # "high", "medium", "low"
    direction: str  # "increases_risk", "decreases_risk", "neutral"
    description: str


# Vital Delta Schema
class SignificantChange(BaseModel):
    feature: str
    display_name: str
    previous_value: Any
    current_value: Any
    change: float
    severity: str  # "significant", "moderate"


# Escalation Detail Schema
class RiskEscalationDetail(BaseModel):
    detected: bool
    from_risk: Optional[RiskLevel] = None
    to_risk: Optional[RiskLevel] = None
    risk_changed: bool = False
    risk_escalated: bool = False
    probability_change: float = 0.0
    message: str


class PredictionResponse(BaseModel):
    predicted_risk: RiskLevel
    prediction_probability: float = Field(..., ge=0.0, le=1.0, json_schema_extra={"example": 0.87})
    model_version: str = Field(..., json_schema_extra={"example": "1.0.0"})
    disclaimer: str = Field(default=MEDICAL_DISCLAIMER)
    explanation: Optional[List[FeatureContribution]] = None


class AssessmentResponse(VitalsBase):
    id: int
    patient_id: int
    assessment_timestamp: datetime
    predicted_risk: RiskLevel
    prediction_probability: float
    model_version: str
    disclaimer: str = Field(default=MEDICAL_DISCLAIMER)
    explanation: Optional[List[FeatureContribution]] = None
    risk_escalation: Optional[RiskEscalationDetail] = None
    significant_changes: Optional[List[SignificantChange]] = None

    model_config = ConfigDict(from_attributes=True)


class RiskHistoryItem(BaseModel):
    id: int
    assessment_timestamp: datetime
    predicted_risk: RiskLevel
    prediction_probability: float
    model_version: str
    vitals: VitalsBase

    model_config = ConfigDict(from_attributes=True)


class RiskExplanationResponse(BaseModel):
    patient_id: int
    patient_code: str
    full_name: str
    assessment_id: int
    assessment_timestamp: datetime
    model_version: str
    disclaimer: str = Field(default=MEDICAL_DISCLAIMER)
    
    current_prediction: Dict[str, Any]
    previous_prediction: Optional[Dict[str, Any]] = None
    risk_escalation: RiskEscalationDetail
    significant_changes: List[SignificantChange]
    explanation: List[FeatureContribution]
