"""
==============================================================================
  CHURN PREDICTION PLATFORM — FastAPI Main Application
==============================================================================
  Entry point for the backend API server.
  
  Run with:  uvicorn app.main:app --reload --port 8000
==============================================================================
"""

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
import time

from app.config import settings
from app.database import init_db
from app.routes import auth_routes, prediction_routes, metrics_routes
from app.utils.logger import logger


# ═══════════════════════════════════════════════════════════════════════════
#  Create FastAPI Application
# ═══════════════════════════════════════════════════════════════════════════
app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    description=(
        "AI-powered platform for predicting customer churn using "
        "machine learning. Supports Logistic Regression, Random Forest, "
        "and XGBoost classifiers."
    ),
    docs_url="/docs",      # Swagger UI
    redoc_url="/redoc",    # ReDoc
)


# ═══════════════════════════════════════════════════════════════════════════
#  Middleware
# ═══════════════════════════════════════════════════════════════════════════

# CORS — allow frontend requests
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Request timing middleware
@app.middleware("http")
async def add_process_time(request: Request, call_next):
    """Log request duration for monitoring."""
    start_time = time.time()
    response = await call_next(request)
    duration = time.time() - start_time
    response.headers["X-Process-Time"] = str(round(duration, 4))
    logger.debug(f"{request.method} {request.url.path} — {duration:.4f}s")
    return response


# ═══════════════════════════════════════════════════════════════════════════
#  Register Routes
# ═══════════════════════════════════════════════════════════════════════════
app.include_router(auth_routes.router)
app.include_router(prediction_routes.router)
app.include_router(metrics_routes.router)


# ═══════════════════════════════════════════════════════════════════════════
#  Events
# ═══════════════════════════════════════════════════════════════════════════
@app.on_event("startup")
def startup_event():
    """Initialize database on startup."""
    logger.info("🚀 Starting Churn Prediction Platform API...")
    init_db()
    logger.info("✅ Database initialized")


# ═══════════════════════════════════════════════════════════════════════════
#  Root & Health Endpoints
# ═══════════════════════════════════════════════════════════════════════════
@app.get("/", tags=["Health"])
def root():
    """API root — health check."""
    return {
        "app": settings.APP_NAME,
        "version": settings.APP_VERSION,
        "status": "running",
        "docs": "/docs"
    }


@app.get("/health", tags=["Health"])
def health_check():
    """Detailed health check."""
    return {
        "status": "healthy",
        "version": settings.APP_VERSION,
    }


# ═══════════════════════════════════════════════════════════════════════════
#  Global Exception Handler
# ═══════════════════════════════════════════════════════════════════════════
@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    """Catch unhandled exceptions and return a clean JSON response."""
    logger.error(f"Unhandled exception: {exc}", exc_info=True)
    return JSONResponse(
        status_code=500,
        content={"detail": "An internal server error occurred."}
    )
