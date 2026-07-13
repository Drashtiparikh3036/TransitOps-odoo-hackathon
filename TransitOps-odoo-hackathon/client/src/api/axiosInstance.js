import axios from 'axios';

const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api/v1';

const axiosInstance = axios.create({
  baseURL: BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

// ─── Request Interceptor ────────────────────────────────────────────
axiosInstance.interceptors.request.use(
  (config) => {
    const token =
      localStorage.getItem('fleetops_auth_token') ||
      sessionStorage.getItem('fleetops_auth_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ─── Response Interceptor ────────────────────────────────────────────
axiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Handle 401 – Token expired, try refresh
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      try {
        const refreshToken = localStorage.getItem('fleetops_refresh_token');
        if (refreshToken) {
          const response = await axios.post(`${BASE_URL}/auth/refresh-token`, {
            refreshToken,
          });
          const { token } = response.data;
          localStorage.setItem('fleetops_auth_token', token);
          originalRequest.headers.Authorization = `Bearer ${token}`;
          return axiosInstance(originalRequest);
        }
      } catch {
        // Refresh failed — clear storage and redirect to login
        localStorage.removeItem('fleetops_auth_token');
        localStorage.removeItem('fleetops_refresh_token');
        localStorage.removeItem('fleetops_user');
        sessionStorage.clear();
        window.location.href = '/login';
      }
    }

    // Handle 403 – Forbidden
    if (error.response?.status === 403) {
      window.location.href = '/403';
    }

    // Handle 500 – Server error
    if (error.response?.status >= 500) {
      console.error('Server error:', error.response.data);
    }

    return Promise.reject(error);
  }
);

export default axiosInstance;
