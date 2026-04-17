from flask_sqlalchemy import SQLAlchemy
from datetime import datetime

db = SQLAlchemy()


class Customer(db.Model):
    __tablename__ = 'customers'

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False)
    tenure = db.Column(db.Integer, nullable=False)
    monthly_charges = db.Column(db.Float, nullable=False)
    contract_type = db.Column(db.String(50), nullable=False)
    internet_service = db.Column(db.String(50), nullable=False)
    support_calls = db.Column(db.Integer, nullable=False)
    churn_prediction = db.Column(db.Integer, nullable=True)
    prediction_probability = db.Column(db.Float, nullable=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'email': self.email,
            'tenure': self.tenure,
            'monthly_charges': self.monthly_charges,
            'contract_type': self.contract_type,
            'internet_service': self.internet_service,
            'support_calls': self.support_calls,
            'churn_prediction': self.churn_prediction,
            'prediction_probability': self.prediction_probability,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }


class PredictionHistory(db.Model):
    __tablename__ = 'prediction_history'

    id = db.Column(db.Integer, primary_key=True)
    input_data = db.Column(db.Text, nullable=False)
    prediction = db.Column(db.Integer, nullable=False)
    probability = db.Column(db.Float, nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            'id': self.id,
            'input_data': self.input_data,
            'prediction': self.prediction,
            'probability': self.probability,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }
