# 🚀 AI-Based Customer Churn Prediction Platform

A production-ready platform that predicts customer churn using advanced machine learning models (Logistic Regression, Random Forest, XGBoost) and provides a beautiful real-time analytics dashboard.

---

## 🎯 Key Features

- **Automated ML Pipeline**: Synthetic dataset generation and multi-model training with comparative analytics.
- **Production-Ready Backend**: FastAPI with JWT authentication, SQLite/SQLAlchemy ORM, and Pydantic validation.
- **Modern React UI**: Premium dark-mode dashboard with real-time predictions, interactive charts (Chart.js), and history tracking.
- **Model Retraining**: Trigger model retraining directly from the dashboard as new data becomes available.
- **Detailed Metrics**: Compare Accuracy, Precision, Recall, and F1-Scores across different algorithms.

---

## 📁 Project Structure

```text
├── backend/            # FastAPI Application
│   ├── app/            # Source code
│   │   ├── routes/     # API endpoints
│   │   ├── utils/      # Logging & helper utilities
│   │   ├── auth.py     # JWT & Password security
│   │   ├── database.py # DB context & session
│   │   ├── models.py   # SQLAlchemy ORM models
│   │   ├── schemas.py  # Pydantic validation
│   │   └── main.py     # App entry point
│   └── requirements.txt
├── frontend/           # React + Vite Application
│   ├── src/
│   │   ├── components/ # Reusable UI components
│   │   ├── context/    # Auth context
│   │   ├── pages/      # Dashboard, Prediction, Auth pages
│   │   └── services/   # Axios API service
│   └── package.json
├── model/              # ML Module
│   ├── saved_models/   # Pickle/Joblib artifacts
│   └── train.py        # Training & Evaluation script
├── data/               # Dataset Module
│   ├── generate_dataset.py # Synthetic data creator
│   └── telco_churn.csv # Generated dataset
└── Dockerfile          # Production deployment
```

---

## 🛠️ Getting Started

### 1. Prerequisites
- Python 3.9+
- Node.js 18+

### 2. Backend Setup
```bash
cd backend
python -m venv venv
# Windows:
.\venv\Scripts\activate
# Linux/Mac:
source venv/bin/activate

pip install -r requirements.txt
```

### 3. Initialize Data & Model
```bash
# Generate synthetic dataset
cd ../data
python generate_dataset.py

# Train ML models
cd ../model
python train.py
```

### 4. Run Backend
```bash
cd ../backend
uvicorn app.main:app --reload --port 8000
```
Swagger API docs will be available at: `http://localhost:8000/docs`

### 5. Frontend Setup
```bash
cd ../frontend
npm install
npm run dev
```
Open `http://localhost:5173` to access the platform.

---

## 🔐 Authentication
- **Default Login**: You need to **register** an account first.
- Security: Uses Bcrypt for password hashing and HS256 for JWT tokens.

## 📊 Deployment
The project includes a `Dockerfile` for easy containerized deployment.
```bash
docker build -t churn-platform .
docker run -p 8000:8000 churn-platform
```

---

## 🧪 License
Developed for educational and production-ready portfolio purposes.
