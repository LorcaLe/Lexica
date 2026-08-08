<script setup>
import { onMounted, ref } from 'vue';
import api from '../services/api';

// This page exists purely to prove the three layers of the MEVN stack are
// wired up correctly: the Vue frontend can reach the Express backend
// (HTTP round-trip succeeds) and the backend can reach MongoDB
// (the `database` field below reflects mongoose's live connection state).
const status = ref('checking'); // 'checking' | 'ok' | 'error'
const result = ref(null);
const errorMessage = ref('');

async function runCheck() {
  status.value = 'checking';
  errorMessage.value = '';
  try {
    const { data } = await api.get('/health');
    result.value = data;
    status.value = data.database === 'connected' ? 'ok' : 'error';
    if (data.database !== 'connected')
      errorMessage.value = `Backend is reachable but MongoDB is "${data.database}".`;
  } catch (err) {
    status.value = 'error';
    errorMessage.value = err.response
      ? `Backend responded with an error (${err.response.status}).`
      : 'Could not reach the backend API at all. Is the Express server running on port 5000?';
  }
}

onMounted(runCheck);
</script>

<template>
  <section class="card test-page" aria-labelledby="test-page-heading">
    <p class="eyebrow">SYSTEM CHECK</p>
    <h2 id="test-page-heading">Frontend ↔ Backend ↔ Database</h2>
    <p class="lead">
      A simple connectivity test. It calls <code>GET /api/health</code> on the Express server, which
      in turn reports MongoDB's live connection state via Mongoose.
    </p>

    <div class="test-status" role="status" aria-live="polite">
      <span v-if="status === 'checking'" class="badge checking">Checking…</span>
      <span v-else-if="status === 'ok'" class="badge ok">✓ All layers connected</span>
      <span v-else class="badge error">✗ Connection problem</span>
    </div>

    <dl v-if="result" class="test-details">
      <div>
        <dt>API status</dt>
        <dd>{{ result.status }}</dd>
      </div>
      <div>
        <dt>Database state</dt>
        <dd>{{ result.database }}</dd>
      </div>
      <div>
        <dt>Server timestamp</dt>
        <dd>{{ new Date(result.timestamp).toLocaleString() }}</dd>
      </div>
    </dl>

    <p v-if="errorMessage" class="form-error" role="alert">{{ errorMessage }}</p>

    <button class="btn primary" @click="runCheck" :disabled="status === 'checking'">
      {{ status === 'checking' ? 'Checking…' : 'Run check again' }}
    </button>
  </section>
</template>

<style scoped>
.test-page {
  max-width: 560px;
}
.test-status {
  margin: 1rem 0;
}
.badge {
  display: inline-block;
  padding: 0.35rem 0.75rem;
  border-radius: 999px;
  font-weight: 600;
  font-size: 0.85rem;
}
.badge.checking {
  background: var(--accent-soft);
  color: var(--accent);
}
.badge.ok {
  background: #e3f6ea;
  color: #1f8a4c;
}
.badge.error {
  background: #fbe7e7;
  color: var(--danger);
}
.test-details {
  display: grid;
  gap: 0.5rem;
  margin: 1rem 0;
}
.test-details div {
  display: flex;
  justify-content: space-between;
  border-bottom: 1px solid var(--line);
  padding-bottom: 0.35rem;
}
.test-details dt {
  color: var(--muted);
}
.test-details dd {
  margin: 0;
  font-weight: 600;
}
</style>
