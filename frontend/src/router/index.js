import { createRouter, createWebHistory } from 'vue-router';
import DashboardView from '../views/DashboardView.vue'; import VocabularyView from '../views/VocabularyView.vue'; import WordFormView from '../views/WordFormView.vue'; import QuizView from '../views/QuizView.vue'; import StatisticsView from '../views/StatisticsView.vue'; import AboutView from '../views/AboutView.vue';
export default createRouter({
  history: createWebHistory(), routes: [
    { path: '/', component: DashboardView, meta: { title: 'Dashboard' } }, { path: '/vocabulary', component: VocabularyView, meta: { title: 'Vocabulary' } },
    { path: '/add', component: WordFormView, meta: { title: 'Add vocabulary' } }, { path: '/edit/:id', component: WordFormView, meta: { title: 'Edit vocabulary' } },
    { path: '/quiz', component: QuizView, meta: { title: 'Quiz' } }, { path: '/statistics', component: StatisticsView, meta: { title: 'Statistics' } }, { path: '/about', component: AboutView, meta: { title: 'About Lexica' } }
  ]
});
