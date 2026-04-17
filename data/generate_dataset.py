"""
==============================================================================
  CHURN PREDICTION PLATFORM — Synthetic Dataset Generator
==============================================================================
  Generates a realistic Telco Customer Churn dataset for training.
  Run this script to create 'telco_churn.csv' in the data/ folder.
==============================================================================
"""

import pandas as pd
import numpy as np
import os

def generate_dataset(n_samples=7043, seed=42):
    """Generate a synthetic Telco Customer Churn dataset."""
    np.random.seed(seed)
    
    # ── Customer Demographics ──
    gender = np.random.choice(['Male', 'Female'], n_samples)
    senior_citizen = np.random.choice([0, 1], n_samples, p=[0.84, 0.16])
    partner = np.random.choice(['Yes', 'No'], n_samples, p=[0.48, 0.52])
    dependents = np.random.choice(['Yes', 'No'], n_samples, p=[0.30, 0.70])
    
    # ── Account Information ──
    tenure = np.random.randint(0, 73, n_samples)
    contract = np.random.choice(
        ['Month-to-month', 'One year', 'Two year'],
        n_samples, p=[0.55, 0.21, 0.24]
    )
    paperless_billing = np.random.choice(['Yes', 'No'], n_samples, p=[0.59, 0.41])
    payment_method = np.random.choice([
        'Electronic check', 'Mailed check',
        'Bank transfer (automatic)', 'Credit card (automatic)'
    ], n_samples, p=[0.34, 0.23, 0.22, 0.21])
    
    # ── Services ──
    phone_service = np.random.choice(['Yes', 'No'], n_samples, p=[0.90, 0.10])
    multiple_lines = np.where(
        phone_service == 'No', 'No phone service',
        np.random.choice(['Yes', 'No'], n_samples, p=[0.42, 0.58])
    )
    internet_service = np.random.choice(
        ['DSL', 'Fiber optic', 'No'],
        n_samples, p=[0.34, 0.44, 0.22]
    )
    
    # Internet-dependent services
    def internet_dependent():
        return np.where(
            internet_service == 'No', 'No internet service',
            np.random.choice(['Yes', 'No'], n_samples, p=[0.44, 0.56])
        )
    
    online_security = internet_dependent()
    online_backup = internet_dependent()
    device_protection = internet_dependent()
    tech_support = internet_dependent()
    streaming_tv = internet_dependent()
    streaming_movies = internet_dependent()
    
    # ── Charges ──
    # Monthly charges correlate with services
    base_charge = 20.0
    monthly_charges = base_charge + np.random.normal(0, 5, n_samples)
    monthly_charges += np.where(internet_service == 'Fiber optic', 40, 0)
    monthly_charges += np.where(internet_service == 'DSL', 20, 0)
    monthly_charges += np.where(online_security == 'Yes', 5, 0)
    monthly_charges += np.where(online_backup == 'Yes', 5, 0)
    monthly_charges += np.where(streaming_tv == 'Yes', 10, 0)
    monthly_charges += np.where(streaming_movies == 'Yes', 10, 0)
    monthly_charges = np.clip(monthly_charges, 18.25, 118.75)
    monthly_charges = np.round(monthly_charges, 2)
    
    total_charges = np.round(monthly_charges * tenure + np.random.normal(0, 50, n_samples), 2)
    total_charges = np.clip(total_charges, 18.8, 8684.8)
    
    # ── Churn Label (realistic correlations) ──
    churn_prob = np.zeros(n_samples) + 0.15  # base churn rate
    
    # Higher churn for month-to-month contracts
    churn_prob += np.where(contract == 'Month-to-month', 0.25, 0)
    churn_prob += np.where(contract == 'Two year', -0.10, 0)
    
    # Higher churn for fiber optic (often due to price)
    churn_prob += np.where(internet_service == 'Fiber optic', 0.10, 0)
    
    # Lower churn for longer tenure
    churn_prob -= tenure / 250.0
    
    # Higher churn with electronic check
    churn_prob += np.where(payment_method == 'Electronic check', 0.08, 0)
    
    # Lower churn with security/support
    churn_prob -= np.where(online_security == 'Yes', 0.05, 0)
    churn_prob -= np.where(tech_support == 'Yes', 0.05, 0)
    
    # Senior citizens churn more
    churn_prob += senior_citizen * 0.05
    
    # Higher charges = more churn
    churn_prob += (monthly_charges - 50) / 500.0
    
    churn_prob = np.clip(churn_prob, 0.02, 0.95)
    churn = np.array(['Yes' if np.random.random() < p else 'No' for p in churn_prob])
    
    # ── Build DataFrame ──
    df = pd.DataFrame({
        'customerID': [f'CUST-{str(i).zfill(5)}' for i in range(1, n_samples + 1)],
        'gender': gender,
        'SeniorCitizen': senior_citizen,
        'Partner': partner,
        'Dependents': dependents,
        'tenure': tenure,
        'PhoneService': phone_service,
        'MultipleLines': multiple_lines,
        'InternetService': internet_service,
        'OnlineSecurity': online_security,
        'OnlineBackup': online_backup,
        'DeviceProtection': device_protection,
        'TechSupport': tech_support,
        'StreamingTV': streaming_tv,
        'StreamingMovies': streaming_movies,
        'Contract': contract,
        'PaperlessBilling': paperless_billing,
        'PaymentMethod': payment_method,
        'MonthlyCharges': monthly_charges,
        'TotalCharges': total_charges,
        'Churn': churn
    })
    
    # Save to CSV
    output_path = os.path.join(os.path.dirname(__file__), 'telco_churn.csv')
    df.to_csv(output_path, index=False)
    print(f"✅ Dataset generated: {output_path}")
    print(f"   Shape: {df.shape}")
    print(f"   Churn rate: {(df['Churn'] == 'Yes').mean():.2%}")
    
    return df

if __name__ == '__main__':
    generate_dataset()
