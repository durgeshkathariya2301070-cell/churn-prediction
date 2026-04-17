"""
==============================================================================
  CHURN PREDICTION PLATFORM — Pydantic Schemas (Request/Response Validation)
==============================================================================
"""

from datetime import datetime
from typing import Optional, Dict, Any, List
from pydantic import BaseModel, Field, EmailStr


# ═══════════════════════════════════════════════════════════════════════════
#  Authentication Schemas
# ═══════════════════════════════════════════════════════════════════════════

class UserRegister(BaseModel):
    """Schema for user registration."""
    username: str = Field(..., min_length=3, max_length=50, description="Username")
    email: str = Field(..., description="Email address")
    password: str = Field(..., min_length=6, max_length=100, description="Password")

    class Config:
        json_schema_extra = {
            "example": {
                "username": "john_doe",
                "email": "john@example.com",
                "password": "securePass123"
            }
        }


class UserLogin(BaseModel):
    """Schema for user login."""
    username: str = Field(..., description="Username")
    password: str = Field(..., description="Password")


class UserResponse(BaseModel):
    """Schema for user response (no password exposed)."""
    id: int
    username: str
    email: str
    created_at: datetime

    class Config:
        from_attributes = True


class TokenResponse(BaseModel):
    """Schema for JWT token response."""
    access_token: str
    token_type: str = "bearer"
    user: UserResponse


# ═══════════════════════════════════════════════════════════════════════════
#  Prediction Schemas
# ═══════════════════════════════════════════════════════════════════════════

class CustomerData(BaseModel):
    """Schema for customer features used in churn prediction."""
    gender: str = Field(..., description="Male or Female")
    SeniorCitizen: int = Field(..., ge=0, le=1, description="1 if senior, 0 otherwise")
    Partner: str = Field(..., description="Yes or No")
    Dependents: str = Field(..., description="Yes or No")
    tenure: int = Field(..., ge=0, le=72, description="Months with company")
    PhoneService: str = Field(..., description="Yes or No")
    MultipleLines: str = Field(..., description="Yes, No, or No phone service")
    InternetService: str = Field(..., description="DSL, Fiber optic, or No")
    OnlineSecurity: str = Field(..., description="Yes, No, or No internet service")
    OnlineBackup: str = Field(..., description="Yes, No, or No internet service")
    DeviceProtection: str = Field(..., description="Yes, No, or No internet service")
    TechSupport: str = Field(..., description="Yes, No, or No internet service")
    StreamingTV: str = Field(..., description="Yes, No, or No internet service")
    StreamingMovies: str = Field(..., description="Yes, No, or No internet service")
    Contract: str = Field(..., description="Month-to-month, One year, or Two year")
    PaperlessBilling: str = Field(..., description="Yes or No")
    PaymentMethod: str = Field(..., description="Payment method")
    MonthlyCharges: float = Field(..., ge=0, description="Monthly charges in dollars")
    TotalCharges: float = Field(..., ge=0, description="Total charges in dollars")

    class Config:
        json_schema_extra = {
            "example": {
                "gender": "Female",
                "SeniorCitizen": 0,
                "Partner": "Yes",
                "Dependents": "No",
                "tenure": 12,
                "PhoneService": "Yes",
                "MultipleLines": "No",
                "InternetService": "Fiber optic",
                "OnlineSecurity": "No",
                "OnlineBackup": "Yes",
                "DeviceProtection": "No",
                "TechSupport": "No",
                "StreamingTV": "Yes",
                "StreamingMovies": "No",
                "Contract": "Month-to-month",
                "PaperlessBilling": "Yes",
                "PaymentMethod": "Electronic check",
                "MonthlyCharges": 70.35,
                "TotalCharges": 844.20
            }
        }


class PredictionResponse(BaseModel):
    """Schema for prediction result."""
    prediction: str  # "Churn" or "Not Churn"
    confidence: float  # 0–1 probability
    risk_level: str  # "Low", "Medium", "High"
    model_used: str
    timestamp: datetime

    class Config:
        from_attributes = True


class PredictionHistoryResponse(BaseModel):
    """Schema for prediction history item."""
    id: int
    input_data: Dict[str, Any]
    prediction: str
    confidence: float
    model_used: Optional[str]
    timestamp: datetime

    class Config:
        from_attributes = True


# ═══════════════════════════════════════════════════════════════════════════
#  Metrics Schemas
# ═══════════════════════════════════════════════════════════════════════════

class ModelMetrics(BaseModel):
    """Schema for model performance metrics."""
    accuracy: float
    precision: float
    recall: float
    f1_score: float
    confusion_matrix: List[List[int]]


class MetricsResponse(BaseModel):
    """Schema for full metrics response."""
    best_model: str
    trained_at: str
    results: Dict[str, ModelMetrics]


class TrainResponse(BaseModel):
    """Schema for training response."""
    message: str
    best_model: str
    metrics: Dict[str, Any]
