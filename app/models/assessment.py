import enum
from datetime import datetime, timezone
from sqlalchemy import Column, Integer, Float, Boolean, String, DateTime, ForeignKey, Enum
from sqlalchemy.orm import relationship
from app.core.database import Base


class RiskLevel(str, enum.Enum):
    LOW = "LOW"
    MEDIUM = "MEDIUM"
    HIGH = "HIGH"


class Assessment(Base):
    __tablename__ = "assessments"

    id = Column(Integer, primary_key=True, index=True)
    patient_id = Column(Integer, ForeignKey("patients.id", ondelete="CASCADE"), nullable=False, index=True)
    
    # Clinical Vitals
    age = Column(Integer, nullable=False)
    heart_rate = Column(Integer, nullable=False)
    systolic_bp = Column(Integer, nullable=False)
    diastolic_bp = Column(Integer, nullable=False)
    temperature = Column(Float, nullable=False)
    oxygen_saturation = Column(Float, nullable=False)
    respiratory_rate = Column(Integer, nullable=False)
    
    # Symptoms
    chest_pain = Column(Boolean, default=False, nullable=False)
    shortness_of_breath = Column(Boolean, default=False, nullable=False)
    dizziness = Column(Boolean, default=False, nullable=False)
    confusion = Column(Boolean, default=False, nullable=False)
    fatigue = Column(Boolean, default=False, nullable=False)
    
    # Triage Predictions
    assessment_timestamp = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc), index=True, nullable=False)
    predicted_risk = Column(Enum(RiskLevel), nullable=False, index=True)
    prediction_probability = Column(Float, nullable=False)
    model_version = Column(String(50), nullable=False)

    patient = relationship("Patient", back_populates="assessments")
