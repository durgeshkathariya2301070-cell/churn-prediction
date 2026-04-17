from flask import Blueprint, request, jsonify
import pickle
import numpy as np
import json
import os
from models import db, PredictionHistory

predict_bp = Blueprint('predict', __name__)

# Load model on module import
MODEL_PATH = os.path.join(os.path.dirname(os.path.dirname(__file__)), 'ml', 'model.pkl')
model_artifacts = None


def load_model():
    global model_artifacts
    if model_artifacts is None:
        with open(MODEL_PATH, 'rb') as f:
            model_artifacts = pickle.load(f)
    return model_artifacts


@predict_bp.route('/api/predict', methods=['POST'])
def predict():
    data = request.get_json()

    if not data:
        return jsonify({'error': 'Request body is required'}), 400

    required = ['tenure', 'monthly_charges', 'contract_type', 'internet_service', 'support_calls']
    missing = [f for f in required if f not in data]
    if missing:
        return jsonify({'error': f'Missing fields: {", ".join(missing)}'}), 400

    try:
        artifacts = load_model()
        model = artifacts['model']
        scaler = artifacts['scaler']
        le_contract = artifacts['le_contract']
        le_internet = artifacts['le_internet']

        # Transform input
        contract_encoded = le_contract.transform([data['contract_type']])[0]
        internet_encoded = le_internet.transform([data['internet_service']])[0]

        features = np.array([[
            float(data['tenure']),
            float(data['monthly_charges']),
            float(contract_encoded),
            float(internet_encoded),
            float(data['support_calls'])
        ]])

        features_scaled = scaler.transform(features)

        # Predict
        prediction = int(model.predict(features_scaled)[0])
        probability = float(model.predict_proba(features_scaled)[0][1])

        # Save to history
        history_entry = PredictionHistory(
            input_data=json.dumps(data),
            prediction=prediction,
            probability=round(probability, 4)
        )
        db.session.add(history_entry)
        db.session.commit()

        return jsonify({
            'prediction': prediction,
            'probability': round(probability, 4),
            'risk_level': 'High Risk' if prediction == 1 else 'Low Risk',
            'message': 'Customer is likely to churn' if prediction == 1 else 'Customer is likely to stay'
        }), 200

    except ValueError as e:
        return jsonify({'error': f'Invalid input values: {str(e)}'}), 400
    except FileNotFoundError:
        return jsonify({'error': 'Model not found. Please train the model first.'}), 500
    except Exception as e:
        return jsonify({'error': f'Prediction failed: {str(e)}'}), 500


@predict_bp.route('/api/predict/history', methods=['GET'])
def prediction_history():
    history = PredictionHistory.query.order_by(PredictionHistory.created_at.desc()).limit(50).all()
    return jsonify([h.to_dict() for h in history]), 200
