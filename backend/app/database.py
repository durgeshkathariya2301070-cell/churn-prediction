"""
==============================================================================
  CHURN PREDICTION PLATFORM — Database Setup (SQLAlchemy ORM)
==============================================================================
"""

from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, DeclarativeBase
from app.config import settings


# ── Engine & Session ──
engine = create_engine(
    settings.DATABASE_URL,
    connect_args={"check_same_thread": False}  # Required for SQLite
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


# ── Base Model ──
class Base(DeclarativeBase):
    pass


# ── Dependency: Get DB session ──
def get_db():
    """Yield a database session and close it after use."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


# ── Create all tables ──
def init_db():
    """Create all database tables."""
    from app.models import User, Prediction  # noqa: F401
    Base.metadata.create_all(bind=engine)
