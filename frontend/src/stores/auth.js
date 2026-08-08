import { defineStore } from 'pinia';
import api from '../services/api';
import { getToken, setToken, clearToken } from '../utils/tokenStorage';

export const useAuthStore = defineStore('auth', {
  state: () => ({
    // Read once on store creation so a page refresh doesn't log the user
    // out; api.js reads the token fresh on every request via tokenStorage.
    token: getToken(),
    user: null,
  }),
  getters: {
    isLoggedIn: (state) => !!state.token,
  },
  actions: {
    async register(name, email, password) {
      const { data } = await api.post('/auth/register', { name, email, password });
      this.setSession(data.token, data.user);
    },
    async login(email, password) {
      const { data } = await api.post('/auth/login', { email, password });
      this.setSession(data.token, data.user);
    },
    async fetchMe() {
      const { data } = await api.get('/auth/me');
      this.user = data;
    },
    setSession(token, user) {
      this.token = token;
      this.user = user;
      setToken(token);
    },
    logout() {
      this.token = null;
      this.user = null;
      clearToken();
    },
  },
});