"""
==============================================================================
  CHURN PREDICTION PLATFORM — Metrics & Training Routes
==============================================================================
  GET  /api/metrics  → Get model performance metrics
  POST /api/train    → Retrain the model
==============================================================================
"""

import os
import sys
import json

from fastapi import APIRouter, HTTPException, status
from app.config import settings
from app.schemas import MetricsResponse, TrainResponse
from app.utils.logger import logger

router = APIRouter(tags=["Model Management"])


# ═══════════════════════════════════════════════════════════════════════════
#  GET /metrics — Get model performance metrics
# ═══════════════════════════════════════════════════════════════════════════
@router.get("/api/metrics", response_model=MetricsResponse)
def get_metrics():
    """Return the performance metrics of all trained models."""
    metrics_path = os.path.join(settings.MODEL_DIR, "metrics.json")

    if not os.path.exists(metrics_path):
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No metrics found. Please train the model first."
        )

    try:
        with open(metrics_path, "r") as f:
            metrics = json.load(f)
        logger.info("Metrics retrieved successfully")
        return metrics
    except Exception as e:
        logger.error(f"Error reading metrics: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Error reading metrics file"
        )


# ═══════════════════════════════════════════════════════════════════════════
#  POST /train — Retrain the model
# ═══════════════════════════════════════════════════════════════════════════
@router.post("/api/train", response_model=TrainResponse)
def retrain_model():
    """Retrain the ML model and save updated artifacts."""
    logger.info("Model retraining initiated")

    try:
        # Add the project root to path so we can import the training script from the model directory
        project_root = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
        sys.path.insert(0, project_root)

        from model.train import run_training_pipeline
        results = run_training_pipeline()

        # Reload the model cache
        from app.routes.prediction_routes import load_model
        load_model()

        # Find best model
        best_model = max(results, key=lambda k: results[k]["f1_score"])

        logger.info(f"Model retrained successfully. Best: {best_model}")

        return TrainResponse(
            message="Model retrained successfully!",
            best_model=best_model,
            metrics=results
        )

    except Exception as e:
        logger.error(f"Training error: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Training failed: {str(e)}"
        )
