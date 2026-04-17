/* ═══════════════════════════════════════════════════════════════════════════
   CHURN PREDICTION PLATFORM — Prediction Form Page
   ═══════════════════════════════════════════════════════════════════════════ */

import { useState } from 'react';
import { predictionAPI } from '../../services/api';
import {
  HiOutlineSparkles,
  HiOutlineUser,
  HiOutlinePhone,
  HiOutlineGlobe,
  HiOutlineCreditCard,
  HiOutlineShieldCheck,
  HiOutlineChartBar,
} from 'react-icons/hi';
import toast from 'react-hot-toast';
import './Predict.css';

// ── Default form values ──
const defaultForm = {
  gender: 'Female',
  SeniorCitizen: 0,
  Partner: 'No',
  Dependents: 'No',
  tenure: 12,
  PhoneService: 'Yes',
  MultipleLines: 'No',
  InternetService: 'Fiber optic',
  OnlineSecurity: 'No',
  OnlineBackup: 'No',
  DeviceProtection: 'No',
  TechSupport: 'No',
  StreamingTV: 'No',
  StreamingMovies: 'No',
  Contract: 'Month-to-month',
  PaperlessBilling: 'Yes',
  PaymentMethod: 'Electronic check',
  MonthlyCharges: 70.35,
  TotalCharges: 844.2,
};

export default function PredictPage() {
  const [form, setForm] = useState(defaultForm);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value, type } = e.target;
    setForm(prev => ({
      ...prev,
      [name]: type === 'number' ? parseFloat(value) || 0 : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setResult(null);

    try {
      const response = await predictionAPI.predict(form);
      setResult(response);
      toast.success('Prediction complete!');
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Prediction failed. Is the model trained?');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setForm(defaultForm);
    setResult(null);
  };

  // ── Form field sections ──
  const sections = [
    {
      title: 'Customer Demographics',
      icon: HiOutlineUser,
      fields: [
        { name: 'gender', label: 'Gender', type: 'select', options: ['Male', 'Female'] },
        { name: 'SeniorCitizen', label: 'Senior Citizen', type: 'select', options: [{ value: 0, label: 'No' }, { value: 1, label: 'Yes' }] },
        { name: 'Partner', label: 'Partner', type: 'select', options: ['Yes', 'No'] },
        { name: 'Dependents', label: 'Dependents', type: 'select', options: ['Yes', 'No'] },
      ],
    },
    {
      title: 'Account Information',
      icon: HiOutlineCreditCard,
      fields: [
        { name: 'tenure', label: 'Tenure (months)', type: 'number', min: 0, max: 72 },
        { name: 'Contract', label: 'Contract', type: 'select', options: ['Month-to-month', 'One year', 'Two year'] },
        { name: 'PaperlessBilling', label: 'Paperless Billing', type: 'select', options: ['Yes', 'No'] },
        { name: 'PaymentMethod', label: 'Payment Method', type: 'select', options: ['Electronic check', 'Mailed check', 'Bank transfer (automatic)', 'Credit card (automatic)'] },
      ],
    },
    {
      title: 'Phone Services',
      icon: HiOutlinePhone,
      fields: [
        { name: 'PhoneService', label: 'Phone Service', type: 'select', options: ['Yes', 'No'] },
        { name: 'MultipleLines', label: 'Multiple Lines', type: 'select', options: ['Yes', 'No', 'No phone service'] },
      ],
    },
    {
      title: 'Internet Services',
      icon: HiOutlineGlobe,
      fields: [
        { name: 'InternetService', label: 'Internet Service', type: 'select', options: ['DSL', 'Fiber optic', 'No'] },
        { name: 'OnlineSecurity', label: 'Online Security', type: 'select', options: ['Yes', 'No', 'No internet service'] },
        { name: 'OnlineBackup', label: 'Online Backup', type: 'select', options: ['Yes', 'No', 'No internet service'] },
        { name: 'DeviceProtection', label: 'Device Protection', type: 'select', options: ['Yes', 'No', 'No internet service'] },
        { name: 'TechSupport', label: 'Tech Support', type: 'select', options: ['Yes', 'No', 'No internet service'] },
        { name: 'StreamingTV', label: 'Streaming TV', type: 'select', options: ['Yes', 'No', 'No internet service'] },
        { name: 'StreamingMovies', label: 'Streaming Movies', type: 'select', options: ['Yes', 'No', 'No internet service'] },
      ],
    },
    {
      title: 'Charges',
      icon: HiOutlineChartBar,
      fields: [
        { name: 'MonthlyCharges', label: 'Monthly Charges ($)', type: 'number', min: 0, step: 0.01 },
        { name: 'TotalCharges', label: 'Total Charges ($)', type: 'number', min: 0, step: 0.01 },
      ],
    },
  ];

  return (
    <div className="predict-page fade-in">
      <div className="predict-page__header">
        <h1 className="page-title">Churn Prediction</h1>
        <p className="page-subtitle">
          Enter customer data to predict churn probability
        </p>
      </div>

      <div className="predict-layout">
        {/* ── Form ── */}
        <form onSubmit={handleSubmit} className="predict-form">
          {sections.map((section, idx) => (
            <div key={idx} className="predict-section glass-card">
              <h3 className="predict-section__title">
                <section.icon />
                {section.title}
              </h3>
              <div className="predict-section__grid">
                {section.fields.map((field) => (
                  <div key={field.name} className="form-group">
                    <label className="form-label" htmlFor={`field-${field.name}`}>
                      {field.label}
                    </label>
                    {field.type === 'select' ? (
                      <select
                        id={`field-${field.name}`}
                        name={field.name}
                        className="form-select"
                        value={form[field.name]}
                        onChange={handleChange}
                      >
                        {field.options.map((opt) => {
                          const val = typeof opt === 'object' ? opt.value : opt;
                          const lbl = typeof opt === 'object' ? opt.label : opt;
                          return (
                            <option key={val} value={val}>{lbl}</option>
                          );
                        })}
                      </select>
                    ) : (
                      <input
                        id={`field-${field.name}`}
                        name={field.name}
                        type="number"
                        className="form-input"
                        value={form[field.name]}
                        onChange={handleChange}
                        min={field.min}
                        max={field.max}
                        step={field.step || 1}
                      />
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}

          <div className="predict-actions">
            <button
              type="submit"
              className="btn btn-primary btn-lg"
              disabled={loading}
            >
              {loading ? <div className="spinner" /> : <HiOutlineSparkles />}
              {loading ? 'Predicting...' : 'Predict Churn'}
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-lg"
              onClick={handleReset}
            >
              Reset Form
            </button>
          </div>
        </form>

        {/* ── Result Panel ── */}
        <div className="predict-result-panel">
          {result ? (
            <div className={`predict-result glass-card ${
              result.prediction === 'Churn' ? 'predict-result--churn' : 'predict-result--safe'
            }`}>
              <div className="predict-result__badge-wrapper">
                <div className={`predict-result__badge ${
                  result.prediction === 'Churn' ? 'predict-result__badge--churn' : 'predict-result__badge--safe'
                }`}>
                  {result.prediction === 'Churn' ? '⚠️' : '✅'}
                </div>
              </div>

              <h2 className="predict-result__title">
                {result.prediction}
              </h2>

              <div className="predict-result__confidence">
                <div className="predict-result__confidence-bar">
                  <div
                    className="predict-result__confidence-fill"
                    style={{
                      width: `${result.confidence * 100}%`,
                      background: result.prediction === 'Churn'
                        ? 'linear-gradient(90deg, #ef4444, #f97316)'
                        : 'linear-gradient(90deg, #22c55e, #06b6d4)',
                    }}
                  />
                </div>
                <span className="predict-result__confidence-value">
                  {(result.confidence * 100).toFixed(1)}% Confidence
                </span>
              </div>

              <div className="predict-result__meta">
                <div className="predict-result__meta-item">
                  <span className="predict-result__meta-label">Risk Level</span>
                  <span className={`badge badge-${
                    result.risk_level === 'High' ? 'danger' :
                    result.risk_level === 'Medium' ? 'warning' : 'success'
                  }`}>
                    {result.risk_level}
                  </span>
                </div>
                <div className="predict-result__meta-item">
                  <span className="predict-result__meta-label">Model</span>
                  <span className="badge badge-info">{result.model_used}</span>
                </div>
              </div>

              {result.prediction === 'Churn' && (
                <div className="predict-result__alert">
                  <HiOutlineShieldCheck />
                  <p>
                    <strong>Recommendation:</strong> Consider offering this customer 
                    a retention incentive or upgrade to reduce churn risk.
                  </p>
                </div>
              )}
            </div>
          ) : (
            <div className="predict-result-placeholder glass-card">
              <div className="predict-result-placeholder__icon">
                <HiOutlineSparkles />
              </div>
              <h3>Prediction Result</h3>
              <p>
                Fill in the customer details and click "Predict Churn" 
                to see the prediction result here.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
