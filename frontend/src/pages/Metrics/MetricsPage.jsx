/* ═══════════════════════════════════════════════════════════════════════════
   CHURN PREDICTION PLATFORM — Model Metrics Page
   ═══════════════════════════════════════════════════════════════════════════ */

import { useState, useEffect } from 'react';
import { modelAPI } from '../../services/api';
import {
  Chart as ChartJS,
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend,
} from 'chart.js';
import { Radar } from 'react-chartjs-2';
import {
  HiOutlineChartBar,
  HiOutlineRefresh,
  HiOutlineCog,
  HiOutlineCheckCircle,
  HiOutlineTrendingUp,
} from 'react-icons/hi';
import toast from 'react-hot-toast';
import './Metrics.css';

ChartJS.register(RadialLinearScale, PointElement, LineElement, Filler, Tooltip, Legend);

export default function MetricsPage() {
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [training, setTraining] = useState(false);

  useEffect(() => {
    fetchMetrics();
  }, []);

  const fetchMetrics = async () => {
    setLoading(true);
    try {
      const data = await modelAPI.getMetrics();
      setMetrics(data);
    } catch (err) {
      // Metrics might not exist yet
      console.log('No metrics available yet');
    } finally {
      setLoading(false);
    }
  };

  const handleRetrain = async () => {
    setTraining(true);
    try {
      const data = await modelAPI.trainModel();
      toast.success(`Model retrained! Best: ${data.best_model}`);
      await fetchMetrics();
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Training failed');
    } finally {
      setTraining(false);
    }
  };

  // ── Radar Chart Data ──
  const modelNames = metrics ? Object.keys(metrics.results) : [];
  const colors = [
    { bg: 'rgba(99,102,241,0.2)', border: '#6366f1' },
    { bg: 'rgba(34,197,94,0.2)', border: '#22c55e' },
    { bg: 'rgba(6,182,212,0.2)', border: '#06b6d4' },
  ];

  const radarData = {
    labels: ['Accuracy', 'Precision', 'Recall', 'F1-Score'],
    datasets: modelNames.map((name, idx) => ({
      label: name,
      data: [
        metrics.results[name].accuracy * 100,
        metrics.results[name].precision * 100,
        metrics.results[name].recall * 100,
        metrics.results[name].f1_score * 100,
      ],
      backgroundColor: colors[idx % colors.length].bg,
      borderColor: colors[idx % colors.length].border,
      borderWidth: 2,
      pointBackgroundColor: colors[idx % colors.length].border,
      pointBorderColor: '#fff',
      pointBorderWidth: 1,
    })),
  };

  const radarOptions = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      r: {
        min: 0,
        max: 100,
        ticks: {
          stepSize: 20,
          color: '#64748b',
          backdropColor: 'transparent',
          font: { family: 'Inter', size: 10 },
        },
        grid: { color: 'rgba(45,53,85,0.4)' },
        angleLines: { color: 'rgba(45,53,85,0.4)' },
        pointLabels: {
          color: '#94a3b8',
          font: { family: 'Inter', size: 12, weight: 600 },
        },
      },
    },
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          color: '#94a3b8',
          font: { family: 'Inter', size: 12 },
          usePointStyle: true,
          padding: 20,
        },
      },
    },
  };

  if (loading) {
    return (
      <div className="dashboard-loading">
        <div className="spinner spinner-lg" style={{ color: '#6366f1' }} />
        <p>Loading metrics...</p>
      </div>
    );
  }

  return (
    <div className="metrics-page fade-in">
      <div className="metrics-header">
        <div>
          <h1 className="page-title">Model Metrics</h1>
          <p className="page-subtitle">
            Compare model performance and retrain as needed
          </p>
        </div>
        <button
          className="btn btn-primary"
          onClick={handleRetrain}
          disabled={training}
        >
          {training ? <div className="spinner" /> : <HiOutlineRefresh />}
          {training ? 'Training...' : 'Retrain Model'}
        </button>
      </div>

      {metrics ? (
        <>
          {/* ── Best Model Banner ── */}
          <div className="metrics-best glass-card">
            <div className="metrics-best__icon">
              <HiOutlineCheckCircle />
            </div>
            <div className="metrics-best__info">
              <h3>Best Model: {metrics.best_model}</h3>
              <p>
                Trained on {new Date(metrics.trained_at).toLocaleString()} •
                F1-Score: {(metrics.results[metrics.best_model]?.f1_score * 100).toFixed(1)}%
              </p>
            </div>
          </div>

          {/* ── Radar Chart ── */}
          <div className="metrics-radar glass-card">
            <h3 className="chart-card__title" style={{ marginBottom: 16 }}>
              <HiOutlineChartBar /> Performance Radar
            </h3>
            <div style={{ height: 350 }}>
              <Radar data={radarData} options={radarOptions} />
            </div>
          </div>

          {/* ── Model Cards ── */}
          <div className="metrics-grid">
            {modelNames.map((name, idx) => {
              const m = metrics.results[name];
              const isBest = name === metrics.best_model;
              return (
                <div
                  key={name}
                  className={`metrics-model-card glass-card ${
                    isBest ? 'metrics-model-card--best' : ''
                  }`}
                >
                  {isBest && (
                    <div className="metrics-model-card__crown">👑 Best Model</div>
                  )}
                  <h3 className="metrics-model-card__name">{name}</h3>

                  <div className="metrics-model-card__stats">
                    <div className="metrics-stat">
                      <span className="metrics-stat__label">Accuracy</span>
                      <div className="metrics-stat__bar-wrapper">
                        <div
                          className="metrics-stat__bar"
                          style={{
                            width: `${m.accuracy * 100}%`,
                            background: colors[idx % colors.length].border,
                          }}
                        />
                      </div>
                      <span className="metrics-stat__value">
                        {(m.accuracy * 100).toFixed(1)}%
                      </span>
                    </div>
                    <div className="metrics-stat">
                      <span className="metrics-stat__label">Precision</span>
                      <div className="metrics-stat__bar-wrapper">
                        <div
                          className="metrics-stat__bar"
                          style={{
                            width: `${m.precision * 100}%`,
                            background: colors[idx % colors.length].border,
                          }}
                        />
                      </div>
                      <span className="metrics-stat__value">
                        {(m.precision * 100).toFixed(1)}%
                      </span>
                    </div>
                    <div className="metrics-stat">
                      <span className="metrics-stat__label">Recall</span>
                      <div className="metrics-stat__bar-wrapper">
                        <div
                          className="metrics-stat__bar"
                          style={{
                            width: `${m.recall * 100}%`,
                            background: colors[idx % colors.length].border,
                          }}
                        />
                      </div>
                      <span className="metrics-stat__value">
                        {(m.recall * 100).toFixed(1)}%
                      </span>
                    </div>
                    <div className="metrics-stat">
                      <span className="metrics-stat__label">F1-Score</span>
                      <div className="metrics-stat__bar-wrapper">
                        <div
                          className="metrics-stat__bar"
                          style={{
                            width: `${m.f1_score * 100}%`,
                            background: colors[idx % colors.length].border,
                          }}
                        />
                      </div>
                      <span className="metrics-stat__value">
                        {(m.f1_score * 100).toFixed(1)}%
                      </span>
                    </div>
                  </div>

                  {/* Confusion Matrix */}
                  <div className="metrics-confusion">
                    <h4>Confusion Matrix</h4>
                    <div className="metrics-confusion__grid">
                      <div className="metrics-confusion__cell metrics-confusion__cell--tn">
                        <span className="metrics-confusion__label">TN</span>
                        <span className="metrics-confusion__val">{m.confusion_matrix[0][0]}</span>
                      </div>
                      <div className="metrics-confusion__cell metrics-confusion__cell--fp">
                        <span className="metrics-confusion__label">FP</span>
                        <span className="metrics-confusion__val">{m.confusion_matrix[0][1]}</span>
                      </div>
                      <div className="metrics-confusion__cell metrics-confusion__cell--fn">
                        <span className="metrics-confusion__label">FN</span>
                        <span className="metrics-confusion__val">{m.confusion_matrix[1][0]}</span>
                      </div>
                      <div className="metrics-confusion__cell metrics-confusion__cell--tp">
                        <span className="metrics-confusion__label">TP</span>
                        <span className="metrics-confusion__val">{m.confusion_matrix[1][1]}</span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      ) : (
        <div className="metrics-empty glass-card">
          <HiOutlineCog style={{ fontSize: '2.5rem', color: 'var(--text-muted)' }} />
          <h3>No Model Trained Yet</h3>
          <p>Click "Retrain Model" to train the ML models and see performance metrics.</p>
          <button className="btn btn-primary mt-md" onClick={handleRetrain} disabled={training}>
            {training ? <div className="spinner" /> : <HiOutlineTrendingUp />}
            {training ? 'Training...' : 'Train Now'}
          </button>
        </div>
      )}
    </div>
  );
}
