<script setup>
import { computed, onMounted, ref, watchEffect } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useAuthStore } from './stores/auth';
import ToastStack from './components/common/ToastStack.vue';

const route = useRoute();
const router = useRouter();
const auth = useAuthStore();

const dark = ref(localStorage.theme === 'dark');
const mobileOpen = ref(false);

watchEffect(() => {
  document.documentElement.classList.toggle('dark', dark.value);
  localStorage.theme = dark.value ? 'dark' : 'light';
});

const links = [
  { to: '/dashboard', icon: '⌂', label: 'Dashboard' },
  { to: '/vocabulary', icon: '◫', label: 'Vocabulary' },
  { to: '/add', icon: '＋', label: 'Add word' },
  { to: '/quiz', icon: '✦', label: 'Quiz' },
  { to: '/statistics', icon: '◌', label: 'Statistics' },
  { to: '/about', icon: 'i', label: 'About' },
];
// Note: the "System check" page still exists at /test (see router) for
// developer/marker use, but is intentionally left out of this list so it
// doesn't clutter the main navigation for end users.
const title = computed(() => route.meta.title || 'Lexica');

// If a token survived a page refresh, load the user's profile so the app
// has req.user-equivalent info on hand. A 401 here (expired/invalid token)
// is already handled globally by the interceptor in services/api.js.
onMounted(() => {
  if (auth.isLoggedIn && !auth.user) auth.fetchMe().catch(() => { });
});

function logout() {
  auth.logout();
  mobileOpen.value = false;
  router.push('/');
}
</script>

<template>
  <div v-if="auth.isLoggedIn" class="app-shell">
    <aside id="app-sidebar" class="sidebar" :class="{ open: mobileOpen }">
      <RouterLink to="/dashboard" class="brand" @click="mobileOpen = false"><span>ℒ</span> Lexica</RouterLink>
      <p class="tagline">Learn with intent.</p>
      <nav aria-label="Main navigation">
        <RouterLink v-for="link in links" :key="link.to" :to="link.to" @click="mobileOpen = false">
          <i aria-hidden="true">{{ link.icon }}</i>{{ link.label }}
        </RouterLink>
      </nav>
      <div class="sidebar-bottom">
        <button class="theme-toggle" @click="dark = !dark" :aria-pressed="dark" aria-label="Toggle dark mode">
          {{ dark ? '☀' : '☾' }} {{ dark ? 'Light mode' : 'Dark mode' }}
        </button>
        <small>LEXICA · 2026</small>
      </div>
    </aside>
    <main>
      <header>
        <button class="menu" @click="mobileOpen = !mobileOpen" :aria-expanded="mobileOpen" aria-label="Toggle menu"
          aria-controls="app-sidebar">
          ☰
        </button>
        <div>
          <p class="eyebrow">YOUR LANGUAGE SPACE</p>
          <h1>{{ title }}</h1>
        </div>
        <div class="header-user">
          <span v-if="auth.user?.name" class="welcome-badge">Welcome, {{ auth.user.name }}</span>
          <button class="btn danger logout-btn" @click="logout">Log out</button>
        </div>
      </header>
      <section class="page">
        <RouterView />
      </section>
    </main>
  </div>

  <div v-else>
    <header class="guest-topbar">
      <RouterLink to="/" class="brand"><span>ℒ</span> Lexica</RouterLink>
      <nav aria-label="Main navigation">
        <RouterLink class="btn secondary" to="/login">Log in</RouterLink>
        <RouterLink class="btn primary" to="/register">Sign up</RouterLink>
      </nav>
    </header>
    <section class="page">
      <RouterView />
    </section>
  </div>

  <ToastStack />
</template>
