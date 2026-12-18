import axios from 'axios';

// Same-origin API in production; Vite proxies /api to the local backend in development.
const api = axios.create({ timeout: 15000 });
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token && config.url?.startsWith('/api/') && !config.url.startsWith('/api/auth/'))
    config.headers.Authorization = `Bearer ${token}`;
  return config;
});
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (
      error.response?.status === 401 &&
      error.config?.headers?.Authorization === 'Bearer ' + localStorage.getItem('token') &&
      !error.config?.url?.startsWith('/api/auth/')
    ) {
      ['token', 'email', 'username'].forEach((key) => localStorage.removeItem(key));
      window.dispatchEvent(new Event('gymfuel:session-expired'));
    }
    // Redux serializes Error.message; retain the useful API message through unwrap().
    error.message = apiError(error);
    return Promise.reject(error);
  },
);
export function apiError(error) {
  const status = error?.response?.status;
  if (status === 403) return 'Your account does not have permission to do this.';
  if (status === 429) return 'Too many requests. Wait a moment and try again.';
  if (status === 503 && error.response.data?.code === 'DATABASE_UNAVAILABLE')
    return 'GymFuel can’t reach the database right now. Please try again in a moment.';
  if (status >= 500) return 'The server couldn’t complete this request. Please try again.';
  if (error?.code === 'ECONNABORTED') return 'The request timed out. Please try again.';
  if (error?.code === 'ERR_NETWORK')
    return 'Unable to reach GymFuel. Check your connection and try again.';
  const reason = error?.response?.data?.message || error?.response?.data?.error;
  return typeof reason === 'string' ? reason : 'Unable to complete this request. Please try again.';
}
export default api;
