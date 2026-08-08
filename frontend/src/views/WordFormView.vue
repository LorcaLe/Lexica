<script setup>
import { computed, onMounted, reactive, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import api from '../services/api';
import { useToastStore } from '../stores/toast';
const route = useRoute(),
  router = useRouter(),
  toast = useToastStore(),
  busy = ref(false),
  error = ref('');
const editing = computed(() => !!route.params.id);
const form = reactive({
  english: '',
  german: '',
  vietnamese: '',
  type: 'General',
  difficulty: 'Beginner',
  favorite: false,
});
onMounted(async () => {
  if (editing.value)
    try {
      Object.assign(form, (await api.get(`/vocabulary/${route.params.id}`)).data);
    } catch {
      toast.show('Vocabulary entry not found.', 'error');
      router.replace('/vocabulary');
    }
});
async function save() {
  error.value = '';
  for (const field of ['english', 'german', 'vietnamese']) form[field] = form[field].trim();
  if (['english', 'german', 'vietnamese'].some((x) => form[x].length < 1)) {
    error.value = 'English, German and Vietnamese are required.';
    return;
  }
  if (Object.values(form).some((x) => typeof x === 'string' && x.length > 160)) {
    error.value = 'A field is too long.';
    return;
  }
  busy.value = true;
  try {
    if (editing.value) await api.put(`/vocabulary/${route.params.id}`, form);
    else await api.post('/vocabulary', form);
    toast.show(editing.value ? 'Vocabulary updated.' : 'New word added.');
    router.push('/vocabulary');
  } catch (e) {
    error.value = e.response?.data?.message || 'Unable to save this vocabulary.';
  } finally {
    busy.value = false;
  }
}
</script>
<template>
  <div class="form-layout">
    <section>
      <RouterLink class="back-link" to="/vocabulary">← Back to vocabulary</RouterLink>
      <h2>{{ editing ? 'Refine your word' : 'Add a word worth remembering' }}</h2>
      <p class="lead">Give every language the context it deserves.</p>
      <form class="word-form" @submit.prevent="save">
        <p v-if="error" class="form-error" role="alert">{{ error }}</p>
        <label
          >English <em aria-hidden="true">*</em
          ><input
            v-model="form.english"
            maxlength="100"
            placeholder="e.g. Serendipity"
            autofocus
            required
            aria-required="true" /></label
        ><label
          >German <em aria-hidden="true">*</em
          ><input
            v-model="form.german"
            maxlength="100"
            required
            aria-required="true"
            placeholder="e.g. Zufall" /></label
        ><label
          >Vietnamese <em aria-hidden="true">*</em
          ><input
            v-model="form.vietnamese"
            maxlength="160"
            required
            aria-required="true"
            placeholder="e.g. Sự tình cờ may mắn"
        /></label>
        <div class="form-row">
          <label
            >Word type<select v-model="form.type">
              <option>General</option>
              <option>Noun</option>
              <option>Verb</option>
              <option>Adjective</option>
              <option>Phrase</option>
            </select></label
          ><label
            >Difficulty<select v-model="form.difficulty">
              <option>Beginner</option>
              <option>Intermediate</option>
              <option>Advanced</option>
            </select></label
          >
        </div>
        <label class="check"
          ><input v-model="form.favorite" type="checkbox" />
          <span>★ Save as a favorite</span></label
        >
        <div class="form-actions">
          <RouterLink class="btn secondary" to="/vocabulary">Cancel</RouterLink
          ><button class="btn primary" :disabled="busy">
            {{ busy ? 'Saving…' : editing ? 'Save changes' : 'Add vocabulary' }}
          </button>
        </div>
      </form>
    </section>
    <aside class="form-aside">
      <div class="tip-icon">✦</div>
      <h3>A little consistency goes a long way.</h3>
      <p>Words with a clear translation and category are easier to find and revisit later.</p>
    </aside>
  </div>
</template>
