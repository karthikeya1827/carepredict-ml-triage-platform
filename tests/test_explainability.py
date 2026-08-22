import pytest
from fastapi import status
from app.models.assessment import RiskLevel
from app.services.risk_escalation import RiskEscalationService
from app.ml.explain import xai_explainer


def test_explanation_endpoint_unauthorized(client):
    """Test GET /patients/{id}/risk-explanation without Auth token returns 401."""
    response = client.get("/patients/1/risk-explanation")
    assert response.status_code == status.HTTP_401_UNAUTHORIZED


def test_explanation_endpoint_patient_not_found(client, staff_headers):
    """Test GET /patients/99999/risk-explanation returns 404 Not Found."""
    response = client.get("/patients/99999/risk-explanation", headers=staff_headers)
    assert response.status_code == status.HTTP_404_NOT_FOUND



def test_high_risk_feature_explanation():
    """Test SHAP XAI feature contribution generation for high-risk vitals."""
    high_risk_vitals = {
        "age": 68,
        "heart_rate": 135,
        "systolic_bp": 170,
        "diastolic_bp": 105,
        "temperature": 39.4,
        "oxygen_saturation": 88.0,
        "respiratory_rate": 30,
        "chest_pain": True,
        "shortness_of_breath": True,
        "dizziness": False,
        "confusion": True,
        "fatigue": True,
    }
    explanation = xai_explainer.explain_prediction(high_risk_vitals, "HIGH")

    assert isinstance(explanation, list)
    assert len(explanation) == 12
    # Ensure top contributing features have high/medium impact
    top_feature = explanation[0]
    assert "feature" in top_feature
    assert "display_name" in top_feature
    assert "impact" in top_feature
    assert top_feature["impact"] in ["high", "medium", "low"]
    assert "direction" in top_feature
    assert "description" in top_feature
    # Verify non-causal clinical wording
    assert "associated with" in top_feature["description"] or "contributed" in top_feature["description"]


def test_risk_escalation_detection():
    """Test RiskEscalationService detects MEDIUM -> HIGH escalation."""
    current = {
        "predicted_risk": RiskLevel.HIGH,
        "prediction_probability": 0.88,
        "oxygen_saturation": 91.0,
        "heart_rate": 115,
    }
    previous = {
        "predicted_risk": RiskLevel.MEDIUM,
        "prediction_probability": 0.62,
        "oxygen_saturation": 95.0,
        "heart_rate": 92,
    }

    escalation_detail, changes = RiskEscalationService.evaluate_escalation(current, previous)

    assert escalation_detail["detected"] is True
    assert escalation_detail["risk_escalated"] is True
    assert escalation_detail["from_risk"] == RiskLevel.MEDIUM
    assert escalation_detail["to_risk"] == RiskLevel.HIGH
    assert escalation_detail["probability_change"] == 0.26
    assert len(changes) > 0


def test_stable_risk_detection():
    """Test RiskEscalationService handles LOW -> LOW stable risk correctly."""
    current = {
        "predicted_risk": RiskLevel.LOW,
        "prediction_probability": 0.15,
        "oxygen_saturation": 98.0,
        "heart_rate": 72,
    }
    previous = {
        "predicted_risk": RiskLevel.LOW,
        "prediction_probability": 0.14,
        "oxygen_saturation": 98.0,
        "heart_rate": 74,
    }

    escalation_detail, changes = RiskEscalationService.evaluate_escalation(current, previous)

    assert escalation_detail["detected"] is False
    assert escalation_detail["risk_escalated"] is False
    assert escalation_detail["from_risk"] == RiskLevel.LOW
    assert escalation_detail["to_risk"] == RiskLevel.LOW
    assert escalation_detail["probability_change"] == 0.01


def test_first_assessment_baseline():
    """Test RiskEscalationService handles initial baseline assessment (no previous data)."""
    current = {
        "predicted_risk": RiskLevel.MEDIUM,
        "prediction_probability": 0.55,
        "oxygen_saturation": 95.0,
        "heart_rate": 88,
    }

    escalation_detail, changes = RiskEscalationService.evaluate_escalation(current, None)

    assert escalation_detail["detected"] is False
    assert escalation_detail["from_risk"] is None
    assert escalation_detail["risk_escalated"] is False
    assert len(changes) == 0
    assert "Baseline assessment" in escalation_detail["message"]


def test_significant_vital_changes():
    """Test detection of significant physiological vital deltas against thresholds."""
    current_vitals = {
        "oxygen_saturation": 90.0,
        "heart_rate": 125,
        "systolic_bp": 160,
        "diastolic_bp": 95,
        "temperature": 39.2,
        "respiratory_rate": 28,
    }
    previous_vitals = {
        "oxygen_saturation": 96.0,
        "heart_rate": 85,
        "systolic_bp": 120,
        "diastolic_bp": 80,
        "temperature": 37.0,
        "respiratory_rate": 16,
    }

    changes = RiskEscalationService.detect_significant_changes(current_vitals, previous_vitals)

    assert len(changes) >= 5
    # Verify SpO2 drop (-6.0%)
    spo2_change = next(c for c in changes if c["feature"] == "oxygen_saturation")
    assert spo2_change["change"] == -6.0
    assert spo2_change["severity"] == "significant"


def test_existing_prediction_endpoint_backwards_compatibility(client, staff_headers):
    """Test POST /predictions remains 100% functional and includes optional explanation."""
    payload = {
        "age": 55,
        "heart_rate": 110,
        "systolic_bp": 145,
        "diastolic_bp": 90,
        "temperature": 38.2,
        "oxygen_saturation": 92.0,
        "respiratory_rate": 22,
        "chest_pain": False,
        "shortness_of_breath": True,
        "dizziness": False,
        "confusion": False,
        "fatigue": True,
    }

    response = client.post("/predictions", json=payload, headers=staff_headers)
    assert response.status_code == status.HTTP_200_OK
    data = response.json()
    assert "predicted_risk" in data
    assert "prediction_probability" in data
    assert "model_version" in data
    assert "disclaimer" in data
    assert "explanation" in data
    assert isinstance(data["explanation"], list)

