<script setup>
import { computed, ref, watchEffect } from 'vue'; import { useRoute } from 'vue-router'; import ToastStack from './components/common/ToastStack.vue';
const route = useRoute(), dark = ref(localStorage.theme === 'dark'), mobileOpen = ref(false); watchEffect(() => { document.documentElement.classList.toggle('dark', dark.value); localStorage.theme = dark.value ? 'dark' : 'light'; });
const links = [{ to: '/', icon: '⌂', label: 'Dashboard' }, { to: '/vocabulary', icon: '◫', label: 'Vocabulary' }, { to: '/add', icon: '＋', label: 'Add word' }, { to: '/quiz', icon: '✦', label: 'Quiz' }, { to: '/statistics', icon: '◌', label: 'Statistics' }, { to: '/about', icon: 'i', label: 'About' }];
const title = computed(() => route.meta.title || 'Lexica');
</script>
<template>
    <div class="app-shell">
        <aside class="sidebar" :class="{ open: mobileOpen }">
            <RouterLink to="/" class="brand" @click="mobileOpen = false"><span>ℒ</span> Lexica</RouterLink>
            <p class="tagline">Learn with intent.</p>
            <nav>
                <RouterLink v-for="link in links" :key="link.to" :to="link.to" @click="mobileOpen = false">
                    <i>{{ link.icon }}</i>{{ link.label }}
                </RouterLink>
            </nav>
            <div class="sidebar-bottom"><button class="theme-toggle" @click="dark = !dark">{{ dark ? '☀' : '☾' }} {{
                dark ?
                    'Light mode' : 'Dark mode'}}</button><small>LEXICA · 2026</small></div>
        </aside>
        <main>
            <header><button class="menu" @click="mobileOpen = !mobileOpen">☰</button>
                <div>
                    <p class="eyebrow">YOUR LANGUAGE SPACE</p>
                    <h1>{{ title }}</h1>
                </div>
                <RouterLink class="btn primary top-add" to="/add">＋ Add word</RouterLink>
            </header>
            <section class="page">
                <RouterView />
            </section>
        </main>
    </div>
    <ToastStack />
</template>
