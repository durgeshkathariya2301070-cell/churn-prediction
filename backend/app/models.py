"""
==============================================================================
  CHURN PREDICTION PLATFORM — SQLAlchemy ORM Models
==============================================================================
"""

from datetime import datetime
from sqlalchemy import Column, Integer, String, Float, DateTime, Text, JSON
from app.database import Base


class User(Base):
    """User account for authentication."""
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    username = Column(String(50), unique=True, nullable=False, index=True)
    email = Column(String(100), unique=True, nullable=False, index=True)
    hashed_password = Column(String(255), nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    def __repr__(self):
        return f"<User(id={self.id}, username={self.username})>"


class Prediction(Base):
    """Stores each churn prediction request and result."""
    __tablename__ = "predictions"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    user_id = Column(Integer, nullable=True)  # nullable for unauthenticated predictions
    input_data = Column(JSON, nullable=False)  # customer features
    prediction = Column(String(20), nullable=False)  # "Churn" or "Not Churn"
    confidence = Column(Float, nullable=False)  # probability score
    model_used = Column(String(50), nullable=True)
    timestamp = Column(DateTime, default=datetime.utcnow)

    def __repr__(self):
        return f"<Prediction(id={self.id}, result={self.prediction}, confidence={self.confidence})>"
