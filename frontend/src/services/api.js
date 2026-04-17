/* ═══════════════════════════════════════════════════════════════════════════
   CHURN PREDICTION PLATFORM — API Service Layer
   ═══════════════════════════════════════════════════════════════════════════ */

import axios from 'axios';

// ── Base API Configuration ──
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// ── Request Interceptor: Attach JWT Token ──
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ── Response Interceptor: Handle 401 ──
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      // Don't redirect if already on auth page
      if (!window.location.pathname.includes('/login') && 
          !window.location.pathname.includes('/register')) {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

// ═══════════════════════════════════════════════════════════════════════════
//  Authentication API
// ═══════════════════════════════════════════════════════════════════════════
export const authAPI = {
  register: async (data) => {
    const response = await api.post('/api/auth/register', data);
    return response.data;
  },

  login: async (data) => {
    const response = await api.post('/api/auth/login', data);
    return response.data;
  },

  getProfile: async () => {
    const response = await api.get('/api/auth/me');
    return response.data;
  },
};

// ═══════════════════════════════════════════════════════════════════════════
//  Prediction API
// ═══════════════════════════════════════════════════════════════════════════
export const predictionAPI = {
  predict: async (customerData) => {
    const response = await api.post('/api/predict/', customerData);
    return response.data;
  },

  getHistory: async (limit = 50) => {
    const response = await api.get(`/api/predict/history?limit=${limit}`);
    return response.data;
  },

  getStats: async () => {
    const response = await api.get('/api/predict/stats');
    return response.data;
  },
};

// ═══════════════════════════════════════════════════════════════════════════
//  Model Management API
// ═══════════════════════════════════════════════════════════════════════════
export const modelAPI = {
  getMetrics: async () => {
    const response = await api.get('/api/metrics');
    return response.data;
  },

  trainModel: async () => {
    const response = await api.post('/api/train');
    return response.data;
  },
};

export default api;
