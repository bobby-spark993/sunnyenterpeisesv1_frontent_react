import axios from 'axios';

// ── Constants ──────────────────────────────────────────────────────────────────
const BASE_URL        = '/api/v1';
const AUTH_ENDPOINTS  = ['/auth/authenticate', '/auth/register'];

// ── Helpers ───────────────────────────────────────────────────────────────────
const isAuthEndpoint  = (url) => AUTH_ENDPOINTS.some((ep) => url?.includes(ep));
const getToken        = ()    => localStorage.getItem('token');
const clearSession    = ()    => {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
};

// ── Axios Instance ─────────────────────────────────────────────────────────────
const api = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

// ── Request Interceptor ────────────────────────────────────────────────────────
api.interceptors.request.use(
  (config) => {
    // ✅ Remove Content-Type for FormData — axios sets multipart + boundary automatically
    if (config.data instanceof FormData) {
      delete config.headers['Content-Type'];
    }

    // ✅ Attach Bearer token for protected endpoints only
    const token = getToken();
    if (token && !isAuthEndpoint(config.url)) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// ── Response Interceptor ───────────────────────────────────────────────────────
api.interceptors.response.use(
  (response) => response,                         // ✅ removed noisy console.log

  (error) => {
    const { response, config } = error;

    // ✅ Auto logout on 401 for protected endpoints only
    if (response?.status === 401 && !isAuthEndpoint(config?.url)) {
      clearSession();
      window.location.href = '/login';
    }

    return Promise.reject(error);
  }
);

export default api;