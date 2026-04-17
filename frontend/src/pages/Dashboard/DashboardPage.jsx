/* ═══════════════════════════════════════════════════════════════════════════
   CHURN PREDICTION PLATFORM — Dashboard Page
   ═══════════════════════════════════════════════════════════════════════════ */

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { predictionAPI, modelAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import {
  Chart as ChartJS,
  ArcElement,
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { Doughnut, Bar } from 'react-chartjs-2';
import {
  HiOutlineSparkles,
  HiOutlineTrendingUp,
  HiOutlineTrendingDown,
  HiOutlineUsers,
  HiOutlineChartPie,
  HiOutlineClock,
  HiOutlineRefresh,
} from 'react-icons/hi';
import toast from 'react-hot-toast';
import './Dashboard.css';

// Register Chart.js components
ChartJS.register(
  ArcElement, CategoryScale, LinearScale, BarElement,
  PointElement, LineElement, Title, Tooltip, Legend, Filler
);

export default function DashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [statsRes, metricsRes] = await Promise.allSettled([
        predictionAPI.getStats(),
        modelAPI.getMetrics(),
      ]);
      if (statsRes.status === 'fulfilled') setStats(statsRes.value);
      if (metricsRes.status === 'fulfilled') setMetrics(metricsRes.value);
    } catch (err) {
      console.error('Dashboard load error:', err);
    } finally {
      setLoading(false);
    }
  };

  // ── Stat Cards Data ──
  const statCards = [
    {
      label: 'Total Predictions',
      value: stats?.total_predictions || 0,
      icon: HiOutlineChartPie,
      color: '#6366f1',
      gradient: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
    },
    {
      label: 'Churn Detected',
      value: stats?.churn_count || 0,
      icon: HiOutlineTrendingDown,
      color: '#ef4444',
      gradient: 'linear-gradient(135deg, #ef4444 0%, #f97316 100%)',
    },
    {
      label: 'Retained',
      value: stats?.not_churn_count || 0,
      icon: HiOutlineTrendingUp,
      color: '#22c55e',
      gradient: 'linear-gradient(135deg, #22c55e 0%, #06b6d4 100%)',
    },
    {
      label: 'Avg Confidence',
      value: stats ? `${(stats.avg_confidence * 100).toFixed(1)}%` : '—',
      icon: HiOutlineSparkles,
      color: '#06b6d4',
      gradient: 'linear-gradient(135deg, #06b6d4 0%, #8b5cf6 100%)',
    },
  ];

  // ── Churn Distribution Chart ──
  const churnChartData = {
    labels: ['Churn', 'Not Churn'],
    datasets: [{
      data: [stats?.churn_count || 0, stats?.not_churn_count || 0],
      backgroundColor: [
        'rgba(239, 68, 68, 0.8)',
        'rgba(34, 197, 94, 0.8)',
      ],
      borderColor: [
        'rgba(239, 68, 68, 1)',
        'rgba(34, 197, 94, 1)',
      ],
      borderWidth: 2,
      hoverOffset: 8,
    }],
  };

  const churnChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          color: '#94a3b8',
          font: { family: 'Inter', size: 12 },
          padding: 20,
          usePointStyle: true,
        },
      },
    },
    cutout: '65%',
  };

  // ── Model Comparison Chart ──
  const modelNames = metrics ? Object.keys(metrics.results) : [];
  const modelComparisonData = {
    labels: modelNames,
    datasets: [
      {
        label: 'Accuracy',
        data: modelNames.map(name => (metrics?.results[name]?.accuracy || 0) * 100),
        backgroundColor: 'rgba(99, 102, 241, 0.7)',
        borderColor: '#6366f1',
        borderWidth: 1,
        borderRadius: 6,
      },
      {
        label: 'F1-Score',
        data: modelNames.map(name => (metrics?.results[name]?.f1_score || 0) * 100),
        backgroundColor: 'rgba(6, 182, 212, 0.7)',
        borderColor: '#06b6d4',
        borderWidth: 1,
        borderRadius: 6,
      },
    ],
  };

  const modelComparisonOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
        labels: {
          color: '#94a3b8',
          font: { family: 'Inter', size: 12 },
          usePointStyle: true,
        },
      },
    },
    scales: {
      x: {
        ticks: { color: '#94a3b8', font: { family: 'Inter' } },
        grid: { color: 'rgba(45, 53, 85, 0.5)' },
      },
      y: {
        min: 0,
        max: 100,
        ticks: {
          color: '#94a3b8',
          font: { family: 'Inter' },
          callback: (v) => v + '%',
        },
        grid: { color: 'rgba(45, 53, 85, 0.5)' },
      },
    },
  };

  if (loading) {
    return (
      <div className="dashboard-loading">
        <div className="spinner spinner-lg" style={{ color: '#6366f1' }} />
        <p>Loading dashboard...</p>
      </div>
    );
  }

  return (
    <div className="dashboard fade-in">
      {/* ── Welcome Banner ── */}
      <div className="dashboard__banner glass-card">
        <div className="dashboard__banner-content">
          <h1 className="dashboard__banner-title">
            Welcome back, {user?.username} 👋
          </h1>
          <p className="dashboard__banner-desc">
            Here's an overview of your churn prediction analytics.
            {stats?.total_predictions === 0 && ' Make your first prediction to see data here!'}
          </p>
          <button
            className="btn btn-primary"
            onClick={() => navigate('/predict')}
          >
            <HiOutlineSparkles />
            New Prediction
          </button>
        </div>
        <div className="dashboard__banner-decoration">
          <div className="dashboard__banner-circle dashboard__banner-circle--1" />
          <div className="dashboard__banner-circle dashboard__banner-circle--2" />
          <div className="dashboard__banner-circle dashboard__banner-circle--3" />
        </div>
      </div>

      {/* ── Stat Cards ── */}
      <div className="dashboard__stats stagger">
        {statCards.map((card, idx) => (
          <div key={idx} className="stat-card glass-card">
            <div
              className="stat-card__icon"
              style={{ background: card.gradient }}
            >
              <card.icon />
            </div>
            <div className="stat-card__info">
              <span className="stat-card__value">{card.value}</span>
              <span className="stat-card__label">{card.label}</span>
            </div>
          </div>
        ))}
      </div>

      {/* ── Charts Row ── */}
      <div className="dashboard__charts">
        {/* Churn Distribution */}
        <div className="chart-card glass-card">
          <div className="chart-card__header">
            <h3 className="chart-card__title">
              <HiOutlineChartPie /> Churn Distribution
            </h3>
          </div>
          <div className="chart-card__body">
            {stats && stats.total_predictions > 0 ? (
              <div className="chart-card__chart" style={{ height: 260 }}>
                <Doughnut data={churnChartData} options={churnChartOptions} />
              </div>
            ) : (
              <div className="chart-card__empty">
                <p>No predictions yet</p>
                <span>Make predictions to see distribution</span>
              </div>
            )}
          </div>
          {stats && stats.total_predictions > 0 && (
            <div className="chart-card__footer">
              <span className="badge badge-danger">
                Churn Rate: {(stats.churn_rate * 100).toFixed(1)}%
              </span>
            </div>
          )}
        </div>

        {/* Model Comparison */}
        <div className="chart-card glass-card">
          <div className="chart-card__header">
            <h3 className="chart-card__title">
              <HiOutlineTrendingUp /> Model Performance
            </h3>
            {metrics && (
              <span className="badge badge-info">
                Best: {metrics.best_model}
              </span>
            )}
          </div>
          <div className="chart-card__body">
            {metrics ? (
              <div className="chart-card__chart" style={{ height: 260 }}>
                <Bar data={modelComparisonData} options={modelComparisonOptions} />
              </div>
            ) : (
              <div className="chart-card__empty">
                <p>No model trained yet</p>
                <span>Train the model to see performance</span>
              </div>
            )}
          </div>
          {metrics && (
            <div className="chart-card__footer">
              <span className="badge badge-success">
                Trained: {new Date(metrics.trained_at).toLocaleDateString()}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* ── Recent Predictions ── */}
      <div className="recent-card glass-card">
        <div className="chart-card__header">
          <h3 className="chart-card__title">
            <HiOutlineClock /> Recent Predictions
          </h3>
          <button className="btn btn-ghost btn-sm" onClick={fetchData}>
            <HiOutlineRefresh /> Refresh
          </button>
        </div>
        <div className="recent-card__body">
          {stats?.recent_predictions?.length > 0 ? (
            <div className="recent-table">
              <div className="recent-table__header">
                <span>#</span>
                <span>Result</span>
                <span>Confidence</span>
                <span>Time</span>
              </div>
              {stats.recent_predictions.map((pred, i) => (
                <div key={pred.id} className="recent-table__row">
                  <span className="recent-table__id">{pred.id}</span>
                  <span>
                    <span className={`badge ${
                      pred.prediction === 'Churn' ? 'badge-danger' : 'badge-success'
                    }`}>
                      {pred.prediction}
                    </span>
                  </span>
                  <span className="recent-table__confidence">
                    {(pred.confidence * 100).toFixed(1)}%
                  </span>
                  <span className="recent-table__time">
                    {new Date(pred.timestamp).toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="chart-card__empty">
              <p>No predictions yet</p>
              <span>Your prediction history will appear here</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
