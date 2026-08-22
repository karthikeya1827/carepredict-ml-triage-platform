from typing import Any, Dict, List, Optional, Tuple
from app.models.assessment import Assessment, RiskLevel
from app.ml.explain import FEATURE_DISPLAY_NAMES

# Configurable thresholds for significant vital sign changes
VITAL_CHANGE_THRESHOLDS: Dict[str, float] = {
    "oxygen_saturation": 2.0,   # % drop or rise
    "heart_rate": 10.0,         # bpm change
    "systolic_bp": 15.0,        # mmHg change
    "diastolic_bp": 10.0,       # mmHg change
    "temperature": 0.5,         # °C change
    "respiratory_rate": 3.0,    # breaths/min change
}

RISK_LEVEL_SEVERITY = {
    RiskLevel.LOW: 1,
    RiskLevel.MEDIUM: 2,
    RiskLevel.HIGH: 3,
}


class RiskEscalationService:
    """
    Service for comparing patient assessments over time to detect
    risk score escalation and significant physiological vitals changes.
    """

    @staticmethod
    def evaluate_escalation(
        current_assessment: Dict[str, Any],
        previous_assessment: Optional[Dict[str, Any]] = None
    ) -> Tuple[Dict[str, Any], List[Dict[str, Any]]]:
        """
        Evaluates risk escalation status and tracks vital sign changes between assessments.
        """
        curr_risk = current_assessment.get("predicted_risk")
        curr_prob = current_assessment.get("prediction_probability", 0.0)

        if not previous_assessment:
            escalation_detail = {
                "detected": False,
                "from_risk": None,
                "to_risk": curr_risk,
                "risk_changed": False,
                "risk_escalated": False,
                "probability_change": 0.0,
                "message": "Baseline assessment — no previous record available for comparison."
            }
            return escalation_detail, []

        prev_risk = previous_assessment.get("predicted_risk")
        prev_prob = previous_assessment.get("prediction_probability", 0.0)

        prev_severity = RISK_LEVEL_SEVERITY.get(prev_risk, 0)
        curr_severity = RISK_LEVEL_SEVERITY.get(curr_risk, 0)

        risk_changed = prev_risk != curr_risk
        risk_escalated = curr_severity > prev_severity
        prob_change = round(curr_prob - prev_prob, 4)

        if risk_escalated:
            msg = f"Risk escalation detected by monitoring engine: {prev_risk} → {curr_risk} (Probability: {int(prev_prob * 100)}% → {int(curr_prob * 100)}%)."
        elif risk_changed and curr_severity < prev_severity:
            msg = f"Risk level de-escalated: {prev_risk} → {curr_risk}."
        elif risk_changed:
            msg = f"Risk category transition detected: {prev_risk} → {curr_risk}."
        else:
            msg = "Risk status stable compared with previous assessment."

        escalation_detail = {
            "detected": risk_escalated,
            "from_risk": prev_risk,
            "to_risk": curr_risk,
            "risk_changed": risk_changed,
            "risk_escalated": risk_escalated,
            "probability_change": prob_change,
            "message": msg
        }

        # Track vital changes
        significant_changes = RiskEscalationService.detect_significant_changes(
            current_assessment, previous_assessment
        )

        return escalation_detail, significant_changes

    @staticmethod
    def detect_significant_changes(
        current_vitals: Dict[str, Any],
        previous_vitals: Dict[str, Any]
    ) -> List[Dict[str, Any]]:
        """
        Calculates deltas between current and previous vitals against thresholds.
        """
        changes = []
        for feature, threshold in VITAL_CHANGE_THRESHOLDS.items():
            curr_val = current_vitals.get(feature)
            prev_val = previous_vitals.get(feature)

            if curr_val is not None and prev_val is not None:
                delta = round(float(curr_val) - float(prev_val), 2)
                abs_delta = abs(delta)

                if abs_delta >= threshold:
                    # Severity calculation: double threshold = significant, else moderate
                    severity = "significant" if abs_delta >= (threshold * 1.8) else "moderate"
                    display_name = FEATURE_DISPLAY_NAMES.get(feature, feature)
                    
                    changes.append({
                        "feature": feature,
                        "display_name": display_name,
                        "previous_value": prev_val,
                        "current_value": curr_val,
                        "change": delta,
                        "severity": severity,
                    })

        # Sort by absolute change magnitude
        changes.sort(key=lambda x: abs(x["change"]), reverse=True)
        return changes


risk_escalation_service = RiskEscalationService()
