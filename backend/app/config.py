"""
==============================================================================
  CHURN PREDICTION PLATFORM — Application Configuration
==============================================================================
"""

import os
from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    """Application settings loaded from environment variables."""

    # ── Application ──
    APP_NAME: str = "Churn Prediction Platform"
    APP_VERSION: str = "2.0.0"
    DEBUG: bool = True

    # ── Security ──
    SECRET_KEY: str = os.getenv(
        "SECRET_KEY", "churn-platform-super-secret-key-change-in-production"
    )
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60

    # ── Database ──
    DATABASE_URL: str = os.getenv(
        "DATABASE_URL", "sqlite:///./churn_platform.db"
    )

    # ── ML Model Paths ──
    MODEL_DIR: str = os.path.join(
        os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))),
        "model", "saved_models"
    )
    DATA_DIR: str = os.path.join(
        os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))),
        "data"
    )

    # ── CORS ──
    CORS_ORIGINS: list = ["http://localhost:3000", "http://localhost:5173", "*"]

    class Config:
        env_file = ".env"


# Create a global settings instance
settings = Settings()
