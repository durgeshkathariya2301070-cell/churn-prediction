"""
ML Module: Generate synthetic Telco Churn data, train a Random Forest model,
and save the model + preprocessing artifacts as model.pkl.
"""

import numpy as np
import pandas as pd
import pickle
import os
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder, StandardScaler
from sklearn.metrics import accuracy_score, precision_score, recall_score, classification_report


def generate_synthetic_data(n_samples=2000):
    """Generate synthetic customer churn dataset."""
    np.random.seed(42)

    tenure = np.random.randint(1, 72, n_samples)
    monthly_charges = np.round(np.random.uniform(20, 120, n_samples), 2)
    contract_types = np.random.choice(['Month-to-month', 'One year', 'Two year'], n_samples, p=[0.5, 0.3, 0.2])
    internet_services = np.random.choice(['DSL', 'Fiber optic', 'No'], n_samples, p=[0.35, 0.45, 0.20])
    support_calls = np.random.randint(0, 10, n_samples)

    # Generate churn labels with realistic correlations
    churn_prob = np.zeros(n_samples)

    # Short tenure increases churn
    churn_prob += (72 - tenure) / 72 * 0.3

    # High monthly charges increase churn
    churn_prob += (monthly_charges - 20) / 100 * 0.2

    # Month-to-month contracts have higher churn
    churn_prob += np.where(contract_types == 'Month-to-month', 0.25, 0)
    churn_prob += np.where(contract_types == 'One year', 0.05, 0)

    # Fiber optic has higher churn (often correlated with higher charges)
    churn_prob += np.where(internet_services == 'Fiber optic', 0.1, 0)

    # More support calls increase churn
    churn_prob += support_calls / 10 * 0.15

    # Add noise
    churn_prob += np.random.normal(0, 0.1, n_samples)
    churn_prob = np.clip(churn_prob, 0, 1)

    churn = (churn_prob > 0.5).astype(int)

    df = pd.DataFrame({
        'tenure': tenure,
        'monthly_charges': monthly_charges,
        'contract_type': contract_types,
        'internet_service': internet_services,
        'support_calls': support_calls,
        'churn': churn
    })

    return df


def train_and_save_model():
    """Train a Random Forest model and save it with preprocessing artifacts."""
    print("=" * 60)
    print("  CHURN PREDICTION MODEL TRAINING")
    print("=" * 60)

    # Step 1: Generate data
    print("\n[1/5] Generating synthetic dataset...")
    df = generate_synthetic_data(2000)
    print(f"  Dataset shape: {df.shape}")
    print(f"  Churn distribution:\n{df['churn'].value_counts().to_string()}")

    # Step 2: Encode categorical variables
    print("\n[2/5] Encoding categorical variables...")
    le_contract = LabelEncoder()
    le_internet = LabelEncoder()

    df['contract_type_encoded'] = le_contract.fit_transform(df['contract_type'])
    df['internet_service_encoded'] = le_internet.fit_transform(df['internet_service'])

    print(f"  Contract types: {dict(zip(le_contract.classes_, le_contract.transform(le_contract.classes_)))}")
    print(f"  Internet services: {dict(zip(le_internet.classes_, le_internet.transform(le_internet.classes_)))}")

    # Step 3: Prepare features
    print("\n[3/5] Preparing features and scaling...")
    feature_cols = ['tenure', 'monthly_charges', 'contract_type_encoded', 'internet_service_encoded', 'support_calls']
    X = df[feature_cols].values
    y = df['churn'].values

    scaler = StandardScaler()
    X_scaled = scaler.fit_transform(X)

    X_train, X_test, y_train, y_test = train_test_split(X_scaled, y, test_size=0.2, random_state=42, stratify=y)
    print(f"  Training samples: {len(X_train)}")
    print(f"  Testing samples: {len(X_test)}")

    # Step 4: Train model
    print("\n[4/5] Training Random Forest Classifier...")
    model = RandomForestClassifier(
        n_estimators=100,
        max_depth=10,
        min_samples_split=5,
        min_samples_leaf=2,
        random_state=42,
        n_jobs=-1
    )
    model.fit(X_train, y_train)

    # Evaluate
    y_pred = model.predict(X_test)
    accuracy = accuracy_score(y_test, y_pred)
    precision = precision_score(y_test, y_pred)
    recall = recall_score(y_test, y_pred)

    print(f"\n  Model Performance:")
    print(f"  {'Accuracy:':<15} {accuracy:.4f}")
    print(f"  {'Precision:':<15} {precision:.4f}")
    print(f"  {'Recall:':<15} {recall:.4f}")
    print(f"\n  Classification Report:")
    print(classification_report(y_test, y_pred, target_names=['No Churn', 'Churn']))

    # Feature importances
    importances = model.feature_importances_
    feature_names = ['tenure', 'monthly_charges', 'contract_type', 'internet_service', 'support_calls']
    print("  Feature Importances:")
    for name, imp in sorted(zip(feature_names, importances), key=lambda x: x[1], reverse=True):
        print(f"    {name:<20} {imp:.4f}")

    # Step 5: Save model
    print("\n[5/5] Saving model artifacts...")
    model_path = os.path.join(os.path.dirname(__file__), 'model.pkl')

    model_artifacts = {
        'model': model,
        'scaler': scaler,
        'le_contract': le_contract,
        'le_internet': le_internet,
        'feature_cols': feature_cols,
        'accuracy': accuracy,
        'precision': precision,
        'recall': recall
    }

    with open(model_path, 'wb') as f:
        pickle.dump(model_artifacts, f)

    print(f"  Model saved to: {model_path}")
    print(f"  File size: {os.path.getsize(model_path) / 1024:.1f} KB")
    print("\n" + "=" * 60)
    print("  MODEL TRAINING COMPLETE!")
    print("=" * 60)

    return model_artifacts


if __name__ == '__main__':
    train_and_save_model()
