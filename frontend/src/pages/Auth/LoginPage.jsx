/* ═══════════════════════════════════════════════════════════════════════════
   CHURN PREDICTION PLATFORM — Login Page
   ═══════════════════════════════════════════════════════════════════════════ */

import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { HiOutlineSparkles, HiOutlineLockClosed, HiOutlineUser } from 'react-icons/hi';
import toast from 'react-hot-toast';
import './Auth.css';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ username: '', password: '' });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.username || !form.password) {
      toast.error('Please fill in all fields');
      return;
    }
    setLoading(true);
    try {
      await login(form);
      toast.success('Welcome back!');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-bg-glow auth-bg-glow--1" />
      <div className="auth-bg-glow auth-bg-glow--2" />
      <div className="auth-bg-glow auth-bg-glow--3" />

      <div className="auth-container fade-in">
        <div className="auth-card glass-card">
          {/* Header */}
          <div className="auth-header">
            <div className="auth-logo">
              <HiOutlineSparkles />
            </div>
            <h1 className="auth-title">Welcome Back</h1>
            <p className="auth-subtitle">
              Sign in to your ChurnAI account
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="auth-form">
            <div className="form-group">
              <label className="form-label" htmlFor="login-username">Username</label>
              <div className="auth-input-wrapper">
                <HiOutlineUser className="auth-input-icon" />
                <input
                  id="login-username"
                  name="username"
                  type="text"
                  className="form-input auth-input"
                  placeholder="Enter your username"
                  value={form.username}
                  onChange={handleChange}
                  autoComplete="username"
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="login-password">Password</label>
              <div className="auth-input-wrapper">
                <HiOutlineLockClosed className="auth-input-icon" />
                <input
                  id="login-password"
                  name="password"
                  type="password"
                  className="form-input auth-input"
                  placeholder="Enter your password"
                  value={form.password}
                  onChange={handleChange}
                  autoComplete="current-password"
                />
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-lg w-full"
              disabled={loading}
            >
              {loading ? <div className="spinner" /> : null}
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          {/* Footer */}
          <div className="auth-footer">
            <p>
              Don't have an account?{' '}
              <Link to="/register" className="auth-link">Create one</Link>
            </p>
          </div>
        </div>

        {/* Side Info */}
        <div className="auth-info">
          <h2 className="auth-info__title">
            AI-Powered Churn<br />Prediction Platform
          </h2>
          <p className="auth-info__desc">
            Leverage machine learning to identify at-risk customers before they churn. 
            Our platform uses advanced classification models to provide real-time predictions 
            with confidence scoring.
          </p>
          <div className="auth-info__features">
            <div className="auth-info__feature">
              <div className="auth-info__feature-dot" />
              <span>Real-time churn prediction</span>
            </div>
            <div className="auth-info__feature">
              <div className="auth-info__feature-dot" />
              <span>Multi-model comparison</span>
            </div>
            <div className="auth-info__feature">
              <div className="auth-info__feature-dot" />
              <span>Analytics dashboard</span>
            </div>
            <div className="auth-info__feature">
              <div className="auth-info__feature-dot" />
              <span>Model retraining support</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
