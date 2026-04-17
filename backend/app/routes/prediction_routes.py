"""
==============================================================================
  CHURN PREDICTION PLATFORM — Prediction Routes
==============================================================================
  POST /api/predict          → Make a churn prediction
  GET  /api/predict/history  → Get prediction history (protected)
  GET  /api/predict/stats    → Get prediction statistics
==============================================================================
"""

import os
import json
import joblib
import numpy as np
import pandas as pd
from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import func

from app.database import get_db
from app.models import Prediction, User
from app.schemas import CustomerData, PredictionResponse, PredictionHistoryResponse
from app.auth import get_current_user
from app.config import settings
from app.utils.logger import logger

router = APIRouter(prefix="/api/predict", tags=["Predictions"])

# ── Global model cache ──
_model = None
_preprocessor = None
_model_name = None


def load_model():
    """Load the trained model and preprocessor from disk."""
    global _model, _preprocessor, _model_name

    model_path = os.path.join(settings.MODEL_DIR, "best_model.joblib")
    preprocessor_path = os.path.join(settings.MODEL_DIR, "preprocessor.joblib")
    metrics_path = os.path.join(settings.MODEL_DIR, "metrics.json")

    if not os.path.exists(model_path):
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Model not trained yet. Please train the model first via POST /api/train"
        )

    _model = joblib.load(model_path)
    _preprocessor = joblib.load(preprocessor_path)

    if os.path.exists(metrics_path):
        with open(metrics_path, "r") as f:
            metrics = json.load(f)
            _model_name = metrics.get("best_model", "Unknown")
    else:
        _model_name = "Unknown"

    logger.info(f"Model loaded: {_model_name}")
    return _model, _preprocessor, _model_name


def get_model():
    """Get the cached model, loading it if necessary."""
    global _model, _preprocessor, _model_name
    if _model is None:
        load_model()
    return _model, _preprocessor, _model_name


def preprocess_input(customer_data: dict, preprocessor: dict) -> np.ndarray:
    """Transform raw customer data using the saved preprocessor."""
    # Create DataFrame from input
    df = pd.DataFrame([customer_data])

    # Get preprocessing components
    label_encoders = preprocessor["label_encoders"]
    scaler = preprocessor["scaler"]
    feature_names = preprocessor["feature_names"]
    categorical_cols = preprocessor["categorical_cols"]
    numerical_cols = preprocessor["numerical_cols"]

    # Label encode categorical features
    for col in categorical_cols:
        if col in df.columns and col in label_encoders:
            le = label_encoders[col]
            # Handle unseen categories gracefully
            try:
                df[col] = le.transform(df[col])
            except ValueError:
                # If unseen category, use the most frequent class (0)
                df[col] = 0
                logger.warning(f"Unseen category in {col}, defaulting to 0")

    # Scale numerical features
    num_cols_present = [c for c in numerical_cols if c in df.columns]
    if num_cols_present:
        df[num_cols_present] = scaler.transform(df[num_cols_present])

    # Ensure correct feature order
    df = df[feature_names]

    return df.values


# ═══════════════════════════════════════════════════════════════════════════
#  POST /predict — Make a churn prediction
# ═══════════════════════════════════════════════════════════════════════════
@router.post("/", response_model=PredictionResponse)
def predict(
    customer: CustomerData,
    db: Session = Depends(get_db)
):
    """Predict whether a customer will churn."""
    logger.info("Prediction request received")

    try:
        model, preprocessor, model_name = get_model()
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error loading model: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Error loading prediction model"
        )

    # Convert Pydantic model to dict
    input_data = customer.model_dump()

    try:
        # Preprocess
        processed = preprocess_input(input_data, preprocessor)

        # Predict
        prediction_raw = model.predict(processed)[0]
        probability = model.predict_proba(processed)[0]

        churn_probability = float(probability[1])
        prediction_label = "Churn" if prediction_raw == 1 else "Not Churn"

        # Determine risk level
        if churn_probability >= 0.7:
            risk_level = "High"
        elif churn_probability >= 0.4:
            risk_level = "Medium"
        else:
            risk_level = "Low"

        # Save to database
        db_prediction = Prediction(
            input_data=input_data,
            prediction=prediction_label,
            confidence=round(churn_probability, 4),
            model_used=model_name
        )
        db.add(db_prediction)
        db.commit()

        logger.info(f"Prediction: {prediction_label} (confidence: {churn_probability:.4f})")

        return PredictionResponse(
            prediction=prediction_label,
            confidence=round(churn_probability, 4),
            risk_level=risk_level,
            model_used=model_name,
            timestamp=datetime.utcnow()
        )

    except Exception as e:
        logger.error(f"Prediction error: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Prediction failed: {str(e)}"
        )


# ═══════════════════════════════════════════════════════════════════════════
#  GET /predict/history — Get prediction history
# ═══════════════════════════════════════════════════════════════════════════
@router.get("/history", response_model=list[PredictionHistoryResponse])
def get_prediction_history(
    limit: int = 50,
    db: Session = Depends(get_db)
):
    """Get recent prediction history."""
    predictions = (
        db.query(Prediction)
        .order_by(Prediction.timestamp.desc())
        .limit(limit)
        .all()
    )
    return predictions


# ═══════════════════════════════════════════════════════════════════════════
#  GET /predict/stats — Get prediction statistics
# ═══════════════════════════════════════════════════════════════════════════
@router.get("/stats")
def get_prediction_stats(db: Session = Depends(get_db)):
    """Get aggregated prediction statistics for the dashboard."""
    total = db.query(Prediction).count()
    churn_count = db.query(Prediction).filter(Prediction.prediction == "Churn").count()
    not_churn_count = total - churn_count
    avg_confidence = db.query(func.avg(Prediction.confidence)).scalar() or 0

    # Recent predictions (last 10)
    recent = (
        db.query(Prediction)
        .order_by(Prediction.timestamp.desc())
        .limit(10)
        .all()
    )

    return {
        "total_predictions": total,
        "churn_count": churn_count,
        "not_churn_count": not_churn_count,
        "churn_rate": round(churn_count / total, 4) if total > 0 else 0,
        "avg_confidence": round(float(avg_confidence), 4),
        "recent_predictions": [
            {
                "id": p.id,
                "prediction": p.prediction,
                "confidence": p.confidence,
                "timestamp": p.timestamp.isoformat()
            }
            for p in recent
        ]
    }
