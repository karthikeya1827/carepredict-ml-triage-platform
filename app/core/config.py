import os
from typing import Optional
from pydantic_settings import BaseSettings, SettingsConfigDict

BASE_DIR = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))


class Settings(BaseSettings):
    PROJECT_NAME: str = "CarePredict — ML-Based Patient Risk Monitoring & Triage API"
    VERSION: str = "1.0.0"
    API_V1_STR: str = ""
    
    # Database
    DATABASE_URL: str = "postgresql+psycopg://postgres:postgres@localhost:5432/carepredict_db"
    
    # JWT Security
    SECRET_KEY: str = "carepredict-super-secret-key-change-in-production-32bytesmin"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 1440  # 24 hours
    
    # ML Pipeline
    MODEL_PATH: str = os.path.join(BASE_DIR, "app", "ml", "model.joblib")
    SCALER_PATH: str = os.path.join(BASE_DIR, "app", "ml", "scaler.joblib")
    MODEL_VERSION: str = "1.0.0"
    
    model_config = SettingsConfigDict(
        env_file=os.path.join(BASE_DIR, ".env"),
        env_file_encoding="utf-8",
        extra="ignore"
    )


settings = Settings()

