import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

// Sends X-User-Id header for simple school-project authentication
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  try {
    const raw = localStorage.getItem('user_profile');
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
      localStorage.removeItem('user_profile');
      if (window.location.pathname !== '/customer/login') {
        const innerPath = (window.location.pathname.replace(/^\/customer/, '') || '/') + window.location.search;
        window.location.href = `/customer/login?redirect=${encodeURIComponent(innerPath)}`;
      }
    }
    return Promise.reject(error);
  }
);

export function getErrorMessage(error, fallback = 'Something went wrong') {
  return error?.response?.data?.message || error?.message || fallback;
}

export function getFieldErrors(error) {
  const data = error?.response?.data?.data;
  return data && typeof data === 'object' && !Array.isArray(data) ? data : {};
}

export default api;
