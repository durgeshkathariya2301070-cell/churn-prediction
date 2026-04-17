/* ═══════════════════════════════════════════════════════════════════════════
   CHURN PREDICTION PLATFORM — Prediction History Page
   ═══════════════════════════════════════════════════════════════════════════ */

import { useState, useEffect } from 'react';
import { predictionAPI } from '../../services/api';
import {
  HiOutlineDocumentText,
  HiOutlineRefresh,
  HiOutlineSearch,
} from 'react-icons/hi';
import toast from 'react-hot-toast';
import './History.css';

export default function HistoryPage() {
  const [predictions, setPredictions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // all, churn, not-churn
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    setLoading(true);
    try {
      const data = await predictionAPI.getHistory(100);
      setPredictions(data);
    } catch (err) {
      toast.error('Failed to load prediction history');
    } finally {
      setLoading(false);
    }
  };

  // ── Filter predictions ──
  const filtered = predictions.filter((p) => {
    if (filter === 'churn' && p.prediction !== 'Churn') return false;
    if (filter === 'not-churn' && p.prediction !== 'Not Churn') return false;
    return true;
  });

  if (loading) {
    return (
      <div className="dashboard-loading">
        <div className="spinner spinner-lg" style={{ color: '#6366f1' }} />
        <p>Loading history...</p>
      </div>
    );
  }

  return (
    <div className="history-page fade-in">
      <div className="page-header">
        <h1 className="page-title">Prediction History</h1>
        <p className="page-subtitle">
          View all past churn predictions and their results
        </p>
      </div>

      {/* ── Controls ── */}
      <div className="history-controls glass-card">
        <div className="history-filters">
          <button
            className={`btn ${filter === 'all' ? 'btn-primary btn-sm' : 'btn-ghost btn-sm'}`}
            onClick={() => setFilter('all')}
          >
            All ({predictions.length})
          </button>
          <button
            className={`btn ${filter === 'churn' ? 'btn-primary btn-sm' : 'btn-ghost btn-sm'}`}
            onClick={() => setFilter('churn')}
          >
            Churn ({predictions.filter(p => p.prediction === 'Churn').length})
          </button>
          <button
            className={`btn ${filter === 'not-churn' ? 'btn-primary btn-sm' : 'btn-ghost btn-sm'}`}
            onClick={() => setFilter('not-churn')}
          >
            Retained ({predictions.filter(p => p.prediction === 'Not Churn').length})
          </button>
        </div>
        <button className="btn btn-secondary btn-sm" onClick={fetchHistory}>
          <HiOutlineRefresh /> Refresh
        </button>
      </div>

      {/* ── Table ── */}
      {filtered.length > 0 ? (
        <div className="history-table-wrapper glass-card">
          <div className="history-table">
            <div className="history-table__header">
              <span>ID</span>
              <span>Result</span>
              <span>Confidence</span>
              <span>Contract</span>
              <span>Tenure</span>
              <span>Monthly $</span>
              <span>Model</span>
              <span>Date</span>
            </div>
            {filtered.map((pred) => (
              <div key={pred.id} className="history-table__row">
                <span className="history-table__id">#{pred.id}</span>
                <span>
                  <span className={`badge ${
                    pred.prediction === 'Churn' ? 'badge-danger' : 'badge-success'
                  }`}>
                    {pred.prediction}
                  </span>
                </span>
                <span className="history-table__confidence">
                  <div className="history-mini-bar">
                    <div
                      className="history-mini-bar__fill"
                      style={{
                        width: `${pred.confidence * 100}%`,
                        background: pred.prediction === 'Churn'
                          ? '#ef4444' : '#22c55e',
                      }}
                    />
                  </div>
                  {(pred.confidence * 100).toFixed(1)}%
                </span>
                <span className="history-table__detail">
                  {pred.input_data?.Contract || '—'}
                </span>
                <span className="history-table__detail">
                  {pred.input_data?.tenure || '—'} mo
                </span>
                <span className="history-table__detail">
                  ${pred.input_data?.MonthlyCharges?.toFixed(2) || '—'}
                </span>
                <span>
                  <span className="badge badge-info">{pred.model_used || '—'}</span>
                </span>
                <span className="history-table__time">
                  {new Date(pred.timestamp).toLocaleDateString()}
                </span>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="history-empty glass-card">
          <HiOutlineDocumentText />
          <h3>No predictions found</h3>
          <p>
            {predictions.length === 0
              ? 'Make your first prediction to see it here.'
              : 'No predictions match the current filter.'}
          </p>
        </div>
      )}
    </div>
  );
}
