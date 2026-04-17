/* ═══════════════════════════════════════════════════════════════════════════
   CHURN PREDICTION PLATFORM — Register Page
   ═══════════════════════════════════════════════════════════════════════════ */

import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  HiOutlineSparkles,
  HiOutlineLockClosed,
  HiOutlineUser,
  HiOutlineMail,
} from 'react-icons/hi';
import toast from 'react-hot-toast';
import './Auth.css';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.username || !form.email || !form.password) {
      toast.error('Please fill in all fields');
      return;
    }

    if (form.password !== form.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }

    if (form.password.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }

    setLoading(true);
    try {
      await register({
        username: form.username,
        email: form.email,
        password: form.password,
      });
      toast.success('Account created successfully!');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Registration failed');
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
            <h1 className="auth-title">Create Account</h1>
            <p className="auth-subtitle">
              Join ChurnAI and start predicting
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="auth-form">
            <div className="form-group">
              <label className="form-label" htmlFor="reg-username">Username</label>
              <div className="auth-input-wrapper">
                <HiOutlineUser className="auth-input-icon" />
                <input
                  id="reg-username"
                  name="username"
                  type="text"
                  className="form-input auth-input"
                  placeholder="Choose a username"
                  value={form.username}
                  onChange={handleChange}
                  autoComplete="username"
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="reg-email">Email</label>
              <div className="auth-input-wrapper">
                <HiOutlineMail className="auth-input-icon" />
                <input
                  id="reg-email"
                  name="email"
                  type="email"
                  className="form-input auth-input"
                  placeholder="Enter your email"
                  value={form.email}
                  onChange={handleChange}
                  autoComplete="email"
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="reg-password">Password</label>
              <div className="auth-input-wrapper">
                <HiOutlineLockClosed className="auth-input-icon" />
                <input
                  id="reg-password"
                  name="password"
                  type="password"
                  className="form-input auth-input"
                  placeholder="Create a password (6+ characters)"
                  value={form.password}
                  onChange={handleChange}
                  autoComplete="new-password"
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="reg-confirm">Confirm Password</label>
              <div className="auth-input-wrapper">
                <HiOutlineLockClosed className="auth-input-icon" />
                <input
                  id="reg-confirm"
                  name="confirmPassword"
                  type="password"
                  className="form-input auth-input"
                  placeholder="Confirm your password"
                  value={form.confirmPassword}
                  onChange={handleChange}
                  autoComplete="new-password"
                />
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-lg w-full"
              disabled={loading}
            >
              {loading ? <div className="spinner" /> : null}
              {loading ? 'Creating Account...' : 'Create Account'}
            </button>
          </form>

          {/* Footer */}
          <div className="auth-footer">
            <p>
              Already have an account?{' '}
              <Link to="/login" className="auth-link">Sign in</Link>
            </p>
          </div>
        </div>

        {/* Side Info */}
        <div className="auth-info">
          <h2 className="auth-info__title">
            Start Predicting<br />Customer Churn Today
          </h2>
          <p className="auth-info__desc">
            Create your free account and unlock the power of AI-driven customer 
            retention analytics. No credit card required.
          </p>
          <div className="auth-info__features">
            <div className="auth-info__feature">
              <div className="auth-info__feature-dot" />
              <span>Free to get started</span>
            </div>
            <div className="auth-info__feature">
              <div className="auth-info__feature-dot" />
              <span>Instant predictions</span>
            </div>
            <div className="auth-info__feature">
              <div className="auth-info__feature-dot" />
              <span>Secure & private</span>
            </div>
            <div className="auth-info__feature">
              <div className="auth-info__feature-dot" />
              <span>Export analytics</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
