import { createRouter, createWebHistory } from 'vue-router';
import { useAuthStore } from '../stores/auth';

import LandingView from '../views/LandingView.vue';
import LoginView from '../views/LoginView.vue';
import RegisterView from '../views/RegisterView.vue';
import DashboardView from '../views/DashboardView.vue';
import VocabularyView from '../views/VocabularyView.vue';
import WordFormView from '../views/WordFormView.vue';
import QuizView from '../views/QuizView.vue';
import StatisticsView from '../views/StatisticsView.vue';
import AboutView from '../views/AboutView.vue';
import TestView from '../views/TestView.vue';

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      component: LandingView,
      meta: { title: 'Welcome to Lexica', requiresGuest: true },
    },
    { path: '/login', component: LoginView, meta: { title: 'Log in', requiresGuest: true } },
    {
      path: '/register',
      component: RegisterView,
      meta: { title: 'Create your account', requiresGuest: true },
    },
    {
      path: '/dashboard',
      component: DashboardView,
      meta: { title: 'Dashboard', requiresAuth: true },
    },
    {
      path: '/vocabulary',
      component: VocabularyView,
      meta: { title: 'Vocabulary', requiresAuth: true },
    },
    {
      path: '/add',
      component: WordFormView,
      meta: { title: 'Add vocabulary', requiresAuth: true },
    },
    {
      path: '/edit/:id',
      component: WordFormView,
      meta: { title: 'Edit vocabulary', requiresAuth: true },
    },
    { path: '/quiz', component: QuizView, meta: { title: 'Quiz', requiresAuth: true } },
    {
      path: '/statistics',
      component: StatisticsView,
      meta: { title: 'Statistics', requiresAuth: true },
    },
    { path: '/about', component: AboutView, meta: { title: 'About Lexica' } },
    { path: '/test', component: TestView, meta: { title: 'System check' } },
  ],
});

// Guests get bounced to the landing page from anything that requires a
// login; logged-in users get skipped past the landing/login/register
// pages straight into the app, so they never see the marketing page twice.
router.beforeEach((to) => {
  const auth = useAuthStore();

  if (to.meta.requiresAuth && !auth.isLoggedIn) {
    return { path: '/', query: { redirect: to.fullPath } };
  }
  if (to.meta.requiresGuest && auth.isLoggedIn) {
    return '/dashboard';
  }
});

export default router;
