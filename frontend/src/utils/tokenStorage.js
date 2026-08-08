// Small, dependency-free helper so both services/api.js (an axios
// interceptor, which runs outside component context) and stores/auth.js
// can read/write the token without importing each other.
const STORAGE_KEY = 'lexica.token';

export function getToken() {
  return localStorage.getItem(STORAGE_KEY);
}

export function setToken(token) {
  localStorage.setItem(STORAGE_KEY, token);
}

export function clearToken() {
  localStorage.removeItem(STORAGE_KEY);
}
