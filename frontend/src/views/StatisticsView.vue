<script
    setup>    import { onMounted, ref } from 'vue'; import api from '../services/api'; const data = ref(null); onMounted(async () => { try { data.value = (await api.get('/vocabulary/statistics')).data } catch { } });</script>
<template>
    <div v-if="!data" class="skeleton-grid">
        <div v-for="i in 6" :key="i" class="skeleton"></div>
    </div><template v-else>
        <section class="stats-intro">
            <p class="eyebrow">YOUR COLLECTION, AT A GLANCE</p>
            <h2>Every word is progress.</h2>
            <p class="lead">A quiet record of the language you are building.</p>
        </section>
        <section class="metric-grid">
            <article><span>Total words</span><b>{{ data.totalWords }}</b><small>entries in your collection</small>
            </article>
            <article><span>Favorites</span><b>{{ data.favoriteCount }}</b><small>saved for review</small></article>
            <article><span>Average length</span><b>{{ data.averageLength }}</b><small>characters per translation</small>
            </article>
            <article><span>Latest addition</span><b
                    class="word-value">{{ data.latestAdded?.english || '—' }}</b><small>{{ data.latestAdded?.createdAt ? new
                        Date(data.latestAdded.createdAt).toLocaleDateString() :'Start adding words'}}</small></article>
        </section>
        <section class="two-col">
            <article class="card word-stat">
                <p class="eyebrow">SHORTEST TERM</p>
                <h3>{{ data.shortestWord }}</h3>
            </article>
            <article class="card word-stat">
                <p class="eyebrow">LONGEST TERM</p>
                <h3>{{ data.longestWord }}</h3>
            </article>
        </section>
    </template>
</template>
