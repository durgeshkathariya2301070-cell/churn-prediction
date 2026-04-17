"""
==============================================================================
  CHURN PREDICTION PLATFORM — Model Training & Evaluation Script
==============================================================================
  Trains Logistic Regression, Random Forest, and XGBoost classifiers.
  Evaluates all models including accuracy, precision, recall, and F1-score.
  Saves the best model + preprocessor + metrics for production use.
==============================================================================
"""

import os
import sys
import json
import joblib
import warnings
import numpy as np
import pandas as pd
from datetime import datetime

from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder, StandardScaler
from sklearn.linear_model import LogisticRegression
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import (
    accuracy_score,
    precision_score,
    recall_score,
    f1_score,
    classification_report,
    confusion_matrix,
)

warnings.filterwarnings("ignore")

# ── Path Configuration ──────────────────────────────────────────────────────
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATA_DIR = os.path.join(os.path.dirname(BASE_DIR), "data")
MODEL_DIR = os.path.join(BASE_DIR, "saved_models")

os.makedirs(MODEL_DIR, exist_ok=True)


# ═══════════════════════════════════════════════════════════════════════════
#  STEP 1: Load & Clean Data
# ═══════════════════════════════════════════════════════════════════════════
def load_and_clean_data(filepath: str) -> pd.DataFrame:
    """Load CSV data and perform cleaning operations."""
    print("\n📂 Loading dataset...")
    df = pd.read_csv(filepath)
    print(f"   Raw shape: {df.shape}")

    # Drop customer ID — not a predictive feature
    if "customerID" in df.columns:
        df.drop("customerID", axis=1, inplace=True)

    # Convert TotalCharges to numeric (may have whitespace strings)
    if "TotalCharges" in df.columns:
        df["TotalCharges"] = pd.to_numeric(df["TotalCharges"], errors="coerce")

    # Handle missing values — fill numeric with median
    for col in df.select_dtypes(include=[np.number]).columns:
        if df[col].isnull().sum() > 0:
            df[col].fillna(df[col].median(), inplace=True)
            print(f"   Filled {col} missing values with median")

    # Fill categorical missing values with mode
    for col in df.select_dtypes(include=["object"]).columns:
        if df[col].isnull().sum() > 0:
            df[col].fillna(df[col].mode()[0], inplace=True)

    print(f"   Cleaned shape: {df.shape}")
    print(f"   Missing values: {df.isnull().sum().sum()}")
    return df


# ═══════════════════════════════════════════════════════════════════════════
#  STEP 2: Feature Engineering & Encoding
# ═══════════════════════════════════════════════════════════════════════════
def preprocess_data(df: pd.DataFrame):
    """Encode categorical features and scale numerical ones."""
    print("\n🔧 Preprocessing data...")

    # Encode target variable
    df["Churn"] = df["Churn"].map({"Yes": 1, "No": 0})

    # Identify column types
    categorical_cols = df.select_dtypes(include=["object"]).columns.tolist()
    numerical_cols = df.select_dtypes(include=[np.number]).columns.tolist()
    numerical_cols.remove("Churn")  # exclude target

    print(f"   Categorical features: {len(categorical_cols)}")
    print(f"   Numerical features: {len(numerical_cols)}")

    # Label encode each categorical column
    label_encoders = {}
    for col in categorical_cols:
        le = LabelEncoder()
        df[col] = le.fit_transform(df[col])
        label_encoders[col] = le

    # Split features and target
    X = df.drop("Churn", axis=1)
    y = df["Churn"]

    # Scale numerical features
    scaler = StandardScaler()
    X[numerical_cols] = scaler.fit_transform(X[numerical_cols])

    # Store feature names and preprocessing objects
    feature_names = X.columns.tolist()

    print(f"   Final feature count: {X.shape[1]}")
    print(f"   Churn distribution: {dict(y.value_counts())}")

    return X, y, label_encoders, scaler, feature_names, categorical_cols, numerical_cols


# ═══════════════════════════════════════════════════════════════════════════
#  STEP 3: Train Models
# ═══════════════════════════════════════════════════════════════════════════
def train_models(X_train, y_train):
    """Train multiple classification models."""
    print("\n🤖 Training models...")

    models = {
        "Logistic Regression": LogisticRegression(
            max_iter=1000, random_state=42, class_weight="balanced"
        ),
        "Random Forest": RandomForestClassifier(
            n_estimators=200,
            max_depth=10,
            random_state=42,
            class_weight="balanced",
            n_jobs=-1,
        ),
    }

    # Try importing XGBoost
    try:
        from xgboost import XGBClassifier

        models["XGBoost"] = XGBClassifier(
            n_estimators=200,
            max_depth=6,
            learning_rate=0.1,
            random_state=42,
            use_label_encoder=False,
            eval_metric="logloss",
            scale_pos_weight=(y_train == 0).sum() / (y_train == 1).sum(),
        )
    except ImportError:
        print("   ⚠️  XGBoost not installed, skipping...")

    trained_models = {}
    for name, model in models.items():
        print(f"   Training {name}...")
        model.fit(X_train, y_train)
        trained_models[name] = model
        print(f"   ✅ {name} trained successfully")

    return trained_models


# ═══════════════════════════════════════════════════════════════════════════
#  STEP 4: Evaluate Models
# ═══════════════════════════════════════════════════════════════════════════
def evaluate_models(models: dict, X_test, y_test):
    """Evaluate all models and return comparison metrics."""
    print("\n📊 Evaluating models...")

    results = {}
    for name, model in models.items():
        y_pred = model.predict(X_test)
        y_proba = (
            model.predict_proba(X_test)[:, 1]
            if hasattr(model, "predict_proba")
            else None
        )

        metrics = {
            "accuracy": round(accuracy_score(y_test, y_pred), 4),
            "precision": round(precision_score(y_test, y_pred, zero_division=0), 4),
            "recall": round(recall_score(y_test, y_pred, zero_division=0), 4),
            "f1_score": round(f1_score(y_test, y_pred, zero_division=0), 4),
            "confusion_matrix": confusion_matrix(y_test, y_pred).tolist(),
        }

        results[name] = metrics

        print(f"\n   ── {name} ──")
        print(f"   Accuracy:  {metrics['accuracy']:.4f}")
        print(f"   Precision: {metrics['precision']:.4f}")
        print(f"   Recall:    {metrics['recall']:.4f}")
        print(f"   F1 Score:  {metrics['f1_score']:.4f}")
        print(f"   Confusion Matrix: {metrics['confusion_matrix']}")

    return results


# ═══════════════════════════════════════════════════════════════════════════
#  STEP 5: Select Best Model & Save
# ═══════════════════════════════════════════════════════════════════════════
def select_and_save_best(models, results, label_encoders, scaler, feature_names,
                          categorical_cols, numerical_cols):
    """Select the best model by F1-score and save all artifacts."""
    print("\n🏆 Selecting best model...")

    # Find model with highest F1-score
    best_name = max(results, key=lambda k: results[k]["f1_score"])
    best_model = models[best_name]
    best_metrics = results[best_name]

    print(f"   Winner: {best_name} (F1: {best_metrics['f1_score']:.4f})")

    # Save model
    model_path = os.path.join(MODEL_DIR, "best_model.joblib")
    joblib.dump(best_model, model_path)
    print(f"   💾 Model saved: {model_path}")

    # Save preprocessor bundle
    preprocessor = {
        "label_encoders": label_encoders,
        "scaler": scaler,
        "feature_names": feature_names,
        "categorical_cols": categorical_cols,
        "numerical_cols": numerical_cols,
    }
    preprocessor_path = os.path.join(MODEL_DIR, "preprocessor.joblib")
    joblib.dump(preprocessor, preprocessor_path)
    print(f"   💾 Preprocessor saved: {preprocessor_path}")

    # Save metrics
    all_metrics = {
        "best_model": best_name,
        "trained_at": datetime.now().isoformat(),
        "results": results,
    }
    metrics_path = os.path.join(MODEL_DIR, "metrics.json")
    with open(metrics_path, "w") as f:
        json.dump(all_metrics, f, indent=2)
    print(f"   💾 Metrics saved: {metrics_path}")

    return best_name, best_metrics


# ═══════════════════════════════════════════════════════════════════════════
#  MAIN: Full Training Pipeline
# ═══════════════════════════════════════════════════════════════════════════
def run_training_pipeline(data_path: str = None):
    """Execute the complete training pipeline."""
    print("=" * 60)
    print("  🚀 Churn Prediction — Training Pipeline")
    print("=" * 60)

    # Default data path
    if data_path is None:
        data_path = os.path.join(DATA_DIR, "telco_churn.csv")

    # Check if dataset exists — generate if not
    if not os.path.exists(data_path):
        print("\n⚠️  Dataset not found. Generating synthetic dataset...")
        sys.path.insert(0, DATA_DIR)
        from generate_dataset import generate_dataset
        generate_dataset()

    # Step 1: Load and clean
    df = load_and_clean_data(data_path)

    # Step 2: Preprocess
    X, y, label_encoders, scaler, feature_names, cat_cols, num_cols = preprocess_data(df)

    # Step 3: Split data
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=y
    )
    print(f"\n📊 Train/Test split: {X_train.shape[0]} / {X_test.shape[0]}")

    # Step 4: Train models
    trained_models = train_models(X_train, y_train)

    # Step 5: Evaluate
    results = evaluate_models(trained_models, X_test, y_test)

    # Step 6: Select best and save
    best_name, best_metrics = select_and_save_best(
        trained_models, results, label_encoders, scaler,
        feature_names, cat_cols, num_cols
    )

    print("\n" + "=" * 60)
    print(f"  ✅ Training complete! Best model: {best_name}")
    print(f"     F1-Score: {best_metrics['f1_score']:.4f}")
    print("=" * 60)

    return results


if __name__ == "__main__":
    run_training_pipeline()
