import axios from 'axios';

// Same-origin API in production; CRA proxies /api to the local backend in development.
const api = axios.create({ timeout: 15000 });
api.interceptors.request.use(config => {
  const token = localStorage.getItem('token');
  if (token && !config.url?.startsWith('/api/auth/')) config.headers.Authorization = `Bearer ${token}`;
  return config;
});
api.interceptors.response.use(response => response, error => {
  if (error.response?.status === 401 && !error.config?.url?.startsWith('/api/auth/')) {
    ['token', 'email', 'username'].forEach(key => localStorage.removeItem(key));
    window.dispatchEvent(new Event('gymfuel:session-expired'));
  }
  // Redux serializes Error.message; retain the useful API message through unwrap().
  error.message = apiError(error);
  return Promise.reject(error);
});
export const apiError = error => error?.response?.data?.message || error?.response?.data?.error || (error?.code === 'ECONNABORTED' ? 'The request timed out. Please try again.' : 'Unable to complete this request. Please try again.');
export default api;
