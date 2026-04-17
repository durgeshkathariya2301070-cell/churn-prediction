/* ═══════════════════════════════════════════════════════════════════════════
   CHURN PREDICTION PLATFORM — Settings Page
   ═══════════════════════════════════════════════════════════════════════════ */

import { useAuth } from '../../context/AuthContext';
import {
  HiOutlineCog,
  HiOutlineUser,
  HiOutlineServer,
  HiOutlineCode,
  HiOutlineExternalLink,
} from 'react-icons/hi';
import './Settings.css';

export default function SettingsPage() {
  const { user } = useAuth();

  const apiEndpoints = [
    { method: 'POST', path: '/api/auth/register', desc: 'Create user' },
    { method: 'POST', path: '/api/auth/login', desc: 'Login' },
    { method: 'GET', path: '/api/auth/me', desc: 'Get profile' },
    { method: 'POST', path: '/api/predict/', desc: 'Make prediction' },
    { method: 'GET', path: '/api/predict/history', desc: 'Prediction history' },
    { method: 'GET', path: '/api/predict/stats', desc: 'Prediction stats' },
    { method: 'GET', path: '/api/metrics', desc: 'Model metrics' },
    { method: 'POST', path: '/api/train', desc: 'Retrain model' },
  ];

  return (
    <div className="settings-page fade-in">
      <div className="page-header">
        <h1 className="page-title">Settings</h1>
        <p className="page-subtitle">
          Account details and API reference
        </p>
      </div>

      {/* User Profile Card */}
      <div className="settings-section glass-card">
        <h3 className="settings-section__title">
          <HiOutlineUser /> Account Information
        </h3>
        <div className="settings-profile">
          <div className="settings-avatar">
            {user?.username?.[0]?.toUpperCase() || 'U'}
          </div>
          <div className="settings-profile__details">
            <div className="settings-field">
              <span className="settings-field__label">Username</span>
              <span className="settings-field__value">{user?.username}</span>
            </div>
            <div className="settings-field">
              <span className="settings-field__label">Email</span>
              <span className="settings-field__value">{user?.email}</span>
            </div>
            <div className="settings-field">
              <span className="settings-field__label">Member since</span>
              <span className="settings-field__value">
                {user?.created_at
                  ? new Date(user.created_at).toLocaleDateString()
                  : '—'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* API Reference */}
      <div className="settings-section glass-card">
        <div className="settings-section__header">
          <h3 className="settings-section__title">
            <HiOutlineCode /> API Reference
          </h3>
          <a
            href="http://localhost:8000/docs"
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-secondary btn-sm"
          >
            <HiOutlineExternalLink /> Swagger Docs
          </a>
        </div>
        <div className="settings-api-table">
          {apiEndpoints.map((ep, idx) => (
            <div key={idx} className="settings-api-row">
              <span className={`settings-api-method settings-api-method--${ep.method.toLowerCase()}`}>
                {ep.method}
              </span>
              <code className="settings-api-path">{ep.path}</code>
              <span className="settings-api-desc">{ep.desc}</span>
            </div>
          ))}
        </div>
      </div>

      {/* System Info */}
      <div className="settings-section glass-card">
        <h3 className="settings-section__title">
          <HiOutlineServer /> System Information
        </h3>
        <div className="settings-sysinfo">
          <div className="settings-field">
            <span className="settings-field__label">Platform</span>
            <span className="settings-field__value">ChurnAI v2.0</span>
          </div>
          <div className="settings-field">
            <span className="settings-field__label">Backend</span>
            <span className="settings-field__value">FastAPI + Python</span>
          </div>
          <div className="settings-field">
            <span className="settings-field__label">Frontend</span>
            <span className="settings-field__value">React + Vite</span>
          </div>
          <div className="settings-field">
            <span className="settings-field__label">ML Models</span>
            <span className="settings-field__value">Logistic Regression, Random Forest, XGBoost</span>
          </div>
          <div className="settings-field">
            <span className="settings-field__label">Database</span>
            <span className="settings-field__value">SQLite + SQLAlchemy ORM</span>
          </div>
        </div>
      </div>
    </div>
  );
}
