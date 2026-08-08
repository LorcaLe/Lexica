<script setup>
import { onMounted, onUnmounted, reactive, ref, watch } from 'vue';
import api from '../services/api';
import ConfirmModal from '../components/common/ConfirmModal.vue';
import { useToastStore } from '../stores/toast';
const toast = useToastStore(),
  words = ref([]),
  total = ref(0),
  pages = ref(1),
  loading = ref(true),
  deleting = ref(null);
const query = reactive({ q: '', type: '', difficulty: '', sort: 'newest', page: 1, limit: 10 });
let timer;
async function load() {
  loading.value = true;
  try {
    const { data } = await api.get('/vocabulary', { params: query });
    words.value = data.items;
    total.value = data.total;
    pages.value = data.pages || 1;
  } catch {
    toast.show('Could not load vocabulary.', 'error');
  } finally {
    loading.value = false;
  }
}
watch(
  () => [query.q, query.type, query.difficulty, query.sort],
  () => {
    query.page = 1;
    clearTimeout(timer);
    timer = setTimeout(load, 250);
  },
);
onMounted(load);
onUnmounted(() => clearTimeout(timer));
async function favorite(word) {
  try {
    word.favorite = !word.favorite;
    await api.patch(`/vocabulary/${word._id}/favorite`);
  } catch {
    word.favorite = !word.favorite;
    toast.show('Could not update favorite.', 'error');
  }
}
async function remove() {
  try {
    await api.delete(`/vocabulary/${deleting.value._id}`);
    toast.show('Vocabulary deleted.');
    deleting.value = null;
    load();
  } catch {
    toast.show('Could not delete this word.', 'error');
  }
}
</script>
<template>
  <section class="toolbar">
    <div class="search">
      <span aria-hidden="true">⌕</span
      ><label class="sr-only" for="vocab-search">Search vocabulary</label
      ><input
        id="vocab-search"
        v-model="query.q"
        placeholder="Search English, German, Vietnamese, type…"
      />
    </div>
    <label class="sr-only" for="vocab-type">Filter by word type</label
    ><select id="vocab-type" v-model="query.type" aria-label="Filter by word type">
      <option value="">All types</option>
      <option>General</option>
      <option>Noun</option>
      <option>Verb</option>
      <option>Adjective</option>
      <option>Phrase</option></select
    ><label class="sr-only" for="vocab-difficulty">Filter by difficulty</label
    ><select id="vocab-difficulty" v-model="query.difficulty" aria-label="Filter by difficulty">
      <option value="">All levels</option>
      <option>Beginner</option>
      <option>Intermediate</option>
      <option>Advanced</option></select
    ><label class="sr-only" for="vocab-sort">Sort order</label
    ><select id="vocab-sort" v-model="query.sort" aria-label="Sort order">
      <option value="newest">Newest first</option>
      <option value="oldest">Oldest first</option>
      <option value="az">A–Z</option>
      <option value="za">Z–A</option>
    </select>
  </section>
  <div class="list-head">
    <p>
      <b>{{ total }}</b> vocabulary entries
    </p>
    <RouterLink to="/add" class="btn primary">＋ Add word</RouterLink>
  </div>
  <div v-if="loading" class="skeleton-table"><i v-for="i in 6" :key="i"></i></div>
  <div v-else-if="words.length" class="vocab-table">
    <div class="table-header">
      <span>ENGLISH</span><span>GERMAN</span><span>VIETNAMESE</span><span>DETAILS</span
      ><span></span>
    </div>
    <article v-for="word in words" :key="word._id">
      <div>
        <b>{{ word.english }}</b>
      </div>
      <div>{{ word.german }}</div>
      <div>{{ word.vietnamese }}</div>
      <div>
        <span class="badge">{{ word.type }}</span
        ><span class="level" :class="word.difficulty.toLowerCase()">{{ word.difficulty }}</span>
      </div>
      <div class="row-actions">
        <button
          class="icon-btn favorite-btn"
          @click="favorite(word)"
          :class="{ starred: word.favorite }"
          :aria-pressed="word.favorite"
          :aria-label="
            word.favorite
              ? `Remove ${word.english} from favorites`
              : `Mark ${word.english} as favorite`
          "
          :title="word.favorite ? 'Remove from favorites' : 'Add to favorites'"
        >
          ★
        </button>
        <RouterLink
          class="icon-btn edit-btn"
          :to="`/edit/${word._id}`"
          :aria-label="`Edit ${word.english}`"
          title="Edit"
          >✎ Edit</RouterLink
        ><button
          class="icon-btn delete-btn"
          @click="deleting = word"
          :aria-label="`Delete ${word.english}`"
          title="Delete"
        >
          🗑
        </button>
      </div>
    </article>
  </div>
  <div v-else class="empty-state">
    <div>⌁</div>
    <h2>No vocabulary found</h2>
    <p>Try changing your filters, or start building your collection.</p>
    <RouterLink class="btn primary" to="/add">Add your first word</RouterLink>
  </div>
  <div v-if="pages > 1" class="pagination">
    <button
      :disabled="query.page === 1"
      @click="
        query.page--;
        load();
      "
    >
      ← Previous</button
    ><span>Page {{ query.page }} of {{ pages }}</span
    ><button
      :disabled="query.page === pages"
      @click="
        query.page++;
        load();
      "
    >
      Next →
    </button>
  </div>
  <ConfirmModal
    :show="!!deleting"
    :message="`Remove “${deleting?.english}” from your vocabulary?`"
    @cancel="deleting = null"
    @confirm="remove"
  />
</template>
