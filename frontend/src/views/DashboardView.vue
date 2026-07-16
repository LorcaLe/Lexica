<script setup>
import { onMounted, ref } from 'vue'; import api from '../services/api';
const stats = ref(null), random = ref(null), recent = ref([]), loading = ref(true);
async function load() { loading.value = true; try { const [s, r, v] = await Promise.all([api.get('/vocabulary/statistics'), api.get('/vocabulary/random').catch(() => ({ data: null })), api.get('/vocabulary?limit=5')]); stats.value = s.data; random.value = r.data; recent.value = v.data.items; } finally { loading.value = false; } } onMounted(load);
const date = x => new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric' }).format(new Date(x));
</script>
<template>
    <div v-if="loading" class="skeleton-grid">
        <div v-for="i in 5" :key="i" class="skeleton"></div>
    </div><template v-else>
        <section class="hero">
            <div><span class="pill">✦ YOUR DAILY PRACTICE</span>
                <h2>Build a vocabulary<br />that stays with you.</h2>
                <p>Small, intentional steps toward fluency.</p>
                <RouterLink class="btn primary" to="/add">Add a new word <b>→</b></RouterLink>
            </div>
            <div class="hero-orb">A<span>a</span></div>
        </section>
        <section class="stat-grid">
            <article class="stat-card"><span>Total
                    vocabulary</span><strong>{{ stats?.totalWords || 0 }}</strong><small>words in your collection</small>
            </article>
            <article class="stat-card"><span>Favorites</span><strong>{{ stats?.favoriteCount || 0 }}</strong><small>words
                    saved for later</small></article>
            <article class="stat-card"><span>Average
                    length</span><strong>{{ stats?.averageLength || 0 }}</strong><small>characters per term</small>
            </article>
        </section>
        <section class="two-col">
            <article class="card random-card">
                <div class="section-head">
                    <div>
                        <p class="eyebrow">WORD OF THE MOMENT</p>
                        <h2>Random vocabulary</h2>
                    </div><button class="icon-btn" @click="load">↻</button>
                </div><template v-if="random">
                    <h3>{{ random.english }}</h3>
                    <p class="translation">{{ random.german }} <i>·</i> {{ random.vietnamese }}</p><span
                        class="badge">{{ random.type }}</span>
                </template>
                <p v-else class="empty-copy">Add your first word to discover it here.</p>
            </article>
            <article class="card">
                <div class="section-head">
                    <div>
                        <p class="eyebrow">RECENTLY ADDED</p>
                        <h2>Keep the momentum</h2>
                    </div>
                    <RouterLink to="/vocabulary">View all →</RouterLink>
                </div>
                <div v-if="recent.length" class="recent-list">
                    <RouterLink v-for="word in recent" :key="word._id" :to="`/edit/${word._id}`"><span
                            class="word-mark">{{ word.english[0] }}</span><span><b>{{ word.english }}</b><small>{{ word.german }}
                                ·
                                {{ word.vietnamese }}</small></span><time>{{ date(word.createdAt) }}</time></RouterLink>
                </div>
                <p v-else class="empty-copy">Your recent words will appear here.</p>
            </article>
        </section>
    </template>
</template>
