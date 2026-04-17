# ══════════════════════════════════════════════════════════════
#  Dockerfile — Churn Prediction Platform Backend
# ══════════════════════════════════════════════════════════════
FROM python:3.11-slim

# Set working directory
WORKDIR /app

# Install system dependencies
RUN apt-get update && apt-get install -y --no-install-recommends \
    gcc \
    && rm -rf /var/lib/apt/lists/*

# Copy requirements first (for Docker layer caching)
COPY backend/requirements.txt ./requirements.txt
RUN pip install --no-cache-dir -r requirements.txt

# Copy application code
COPY backend/ ./backend/
COPY model/ ./model/
COPY data/ ./data/

# Set working directory to backend
WORKDIR /app/backend

# Generate dataset & train model during build
RUN python -c "import sys; sys.path.insert(0, '/app/data'); from generate_dataset import generate_dataset; generate_dataset()"
RUN python -c "import sys; sys.path.insert(0, '/app/model'); from train import run_training_pipeline; run_training_pipeline()"

# Expose port
EXPOSE 8000

# Run the application
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
