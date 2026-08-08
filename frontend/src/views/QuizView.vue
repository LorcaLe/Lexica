<script setup>
import { computed, ref } from 'vue';
import api from '../services/api';
import { isCorrectAnswer, pickRandom } from '../utils/quiz';
const modes = [
  ['english', 'german', 'English → German'],
  ['german', 'english', 'German → English'],
  ['english', 'vietnamese', 'English → Vietnamese'],
  ['vietnamese', 'english', 'Vietnamese → English'],
];
const list = ref([]),
  mode = ref(modes[0]),
  started = ref(false),
  index = ref(0),
  answer = ref(''),
  answers = ref([]),
  loading = ref(false);
async function start() {
  loading.value = true;
  try {
    const { data } = await api.get('/vocabulary', { params: { limit: 100 } });
    list.value = pickRandom(data.items, 10);
    started.value = true;
    index.value = 0;
    answers.value = [];
    answer.value = '';
  } finally {
    loading.value = false;
  }
}
const current = computed(() => list.value[index.value]);
const done = computed(() => started.value && index.value >= list.value.length);
const score = computed(() => answers.value.filter((a) => a.correct).length);
function next() {
  const correct = isCorrectAnswer(answer.value, current.value[mode.value[1]]);
  answers.value.push({ ...current.value, answer: answer.value, correct });
  index.value++;
  answer.value = '';
}
function reset() {
  started.value = false;
  index.value = 0;
  answers.value = [];
}
</script>
<template>
  <section v-if="!started" class="quiz-start card">
    <span class="quiz-glyph">✦</span>
    <p class="eyebrow">PRACTICE WITH PURPOSE</p>
    <h2>Ready for a quick recall?</h2>
    <p>Ten words, one focused session. Choose a direction and see what stays with you.</p>
    <label
      >Quiz direction<select v-model="mode">
        <option v-for="m in modes" :key="m[2]" :value="m">{{ m[2] }}</option>
      </select></label
    ><button class="btn primary" :disabled="loading" @click="start">
      {{ loading ? 'Preparing…' : 'Start 10-question quiz →' }}
    </button>
    <p class="muted">You need at least one saved vocabulary entry.</p>
  </section>
  <section v-else-if="!done" class="quiz-play">
    <div class="quiz-progress">
      <span>QUESTION {{ index + 1 }} OF {{ list.length }}</span>
      <div><i :style="{ width: `${(index / list.length) * 100}%` }"></i></div>
    </div>
    <p class="eyebrow">TRANSLATE INTO {{ mode[1].toUpperCase() }}</p>
    <h2>{{ current[mode[0]] }}</h2>
    <p class="hint">Type the {{ mode[1] }} translation.</p>
    <form @submit.prevent="next">
      <input v-model="answer" autofocus placeholder="Your answer…" /><button class="btn primary">
        {{ index + 1 === list.length ? 'Finish quiz' : 'Next question →' }}
      </button>
    </form>
  </section>
  <section v-else class="quiz-result">
    <span class="score-ring"
      >{{ score }}<small>/{{ list.length }}</small></span
    >
    <p class="eyebrow">SESSION COMPLETE</p>
    <h2>
      {{
        score === list.length
          ? 'Perfect recall!'
          : score > 6
            ? 'Strong work!'
            : 'Keep building the habit.'
      }}
    </h2>
    <p>You got {{ score }} of {{ list.length }} answers correct.</p>
    <button class="btn primary" @click="reset">Try another quiz</button>
    <div class="review">
      <article v-for="a in answers" :key="a._id" :class="a.correct ? 'correct' : 'incorrect'">
        <b>{{ a[mode[0]] }}</b
        ><span>Your answer: {{ a.answer || '—' }}</span
        ><small>Correct: {{ a[mode[1]] }}</small>
      </article>
    </div>
  </section>
</template>
