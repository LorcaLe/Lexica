import axios from 'axios';
import { getToken, clearToken } from '../utils/tokenStorage';

const api = axios.create({ baseURL: '/api' });

api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// If the token is missing/expired, the backend returns 401 for any
// protected route. Clear the stale token and send the user back to the
// landing page — the same place logout() sends them — instead of
// hardcoding /login and fighting with whatever navigation already
// happened (e.g. a normal logout() call).
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      clearToken();
      if (window.location.pathname !== '/') window.location.assign('/');
    }
    return Promise.reject(error);
  },
);

export default api;