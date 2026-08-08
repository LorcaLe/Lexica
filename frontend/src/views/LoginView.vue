<script setup>
import { ref } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useAuthStore } from '../stores/auth';
import { useToastStore } from '../stores/toast';
import PasswordField from '../components/common/PasswordField.vue';

const router = useRouter();
const route = useRoute();
const auth = useAuthStore();
const toast = useToastStore();

const email = ref('');
const password = ref('');
const error = ref('');
const busy = ref(false);

async function submit() {
  error.value = '';
  busy.value = true;
  try {
    await auth.login(email.value, password.value);
    toast.show(`Welcome back, ${auth.user?.name || 'there'}!`);
    router.push(route.query.redirect || '/dashboard');
  } catch (e) {
    error.value = e.response?.data?.message || 'Could not log in. Please try again.';
  } finally {
    busy.value = false;
  }
}
</script>

<template>
  <div class="auth-page">
    <h1 class="auth-heading">Welcome back,<br />let's continue learning.</h1>
    <p class="lead">Log in to pick up right where you left off.</p>

    <form class="auth-form" @submit.prevent="submit">
      <p v-if="error" class="form-error" role="alert">{{ error }}</p>

      <label>Email
        <input v-model="email" type="email" autocomplete="email" required autofocus />
      </label>

      <PasswordField v-model="password" label="Password" autocomplete="current-password" />

      <button class="btn primary" :disabled="busy">
        {{ busy ? 'Signing in…' : 'Sign in' }}
      </button>
    </form>

    <p class="auth-switch">
      Don't have an account? <RouterLink to="/register">Sign up</RouterLink>
    </p>
  </div>
</template>
