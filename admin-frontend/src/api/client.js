import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

// Sends X-User-Id header for simple school-project admin checks
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  try {
    const raw = localStorage.getItem('admin_user');
    if (raw) {
      const user = JSON.parse(raw);
      if (user?.id) {
        config.headers['X-User-Id'] = String(user.id);
      }
    }
  } catch {
    // ignore invalid storage
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && !error.config?.url?.includes('/auth/login')) {
      localStorage.removeItem('admin_user');
      if (window.location.pathname !== '/admin/login') {
        window.location.href = '/admin/login';
      }
    }
    return Promise.reject(error);
  }
);

export function getErrorMessage(error, fallback = 'Request failed') {
  return error?.response?.data?.message || error?.message || fallback;
}

export function getFieldErrors(error) {
  const data = error?.response?.data?.data;
  return data && typeof data === 'object' && !Array.isArray(data) ? data : {};
}

export default api;
