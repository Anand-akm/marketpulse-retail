import axios from 'axios';

const API_BASE_URL = process.env.NODE_ENV === 'production' 
  ? '/api' 
  : 'http://localhost:8000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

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

export const authAPI = {
  register: (username, password) =>
    api.post('/auth/register', { username, password }),
  login: (username, password) =>
    api.post('/auth/login', { username, password }),
};

export const dashboardAPI = {
  getStats: () => api.get('/dashboard/stats'),
  getRecentActivity: () => api.get('/dashboard/recent-activity'),
};

export const salesAPI = {
  uploadCSV: (file) => {
    const formData = new FormData();
    formData.append('file', file);
    return api.post('/sales/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  getTrends: (startDate, endDate) => {
    const params = {};
    if (startDate) params.start_date = startDate;
    if (endDate) params.end_date = endDate;
    return api.get('/sales/trends', { params });
  },
  getAll: () => api.get('/sales/'),
};

export const inventoryAPI = {
  getAll: () => api.get('/inventory/'),
  getLowStock: () => api.get('/inventory/low-stock'),
  create: (item) => api.post('/inventory/', item),
  update: (id, item) => api.put(`/inventory/${id}`, item),
  delete: (id) => api.delete(`/inventory/${id}`),
};

export const feedbackAPI = {
  getAll: () => api.get('/feedback/'),
  getSummary: () => api.get('/feedback/summary'),
  create: (feedback) => api.post('/feedback/', feedback),
};

export default api;
