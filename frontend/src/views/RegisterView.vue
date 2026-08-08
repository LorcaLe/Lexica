<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../stores/auth';
import { useToastStore } from '../stores/toast';
import PasswordField from '../components/common/PasswordField.vue';

const router = useRouter();
const auth = useAuthStore();
const toast = useToastStore();

const name = ref('');
const email = ref('');
const password = ref('');
const confirmPassword = ref('');
const error = ref('');
const busy = ref(false);

async function submit() {
  error.value = '';

  if (password.value !== confirmPassword.value) {
    error.value = 'Passwords do not match.';
    return;
  }

  busy.value = true;
  try {
    await auth.register(name.value, email.value, password.value);
    toast.show(`Account created. Welcome to Lexica, ${auth.user?.name || 'there'}!`);
    router.push('/dashboard');
  } catch (e) {
    error.value = e.response?.data?.message || 'Could not create your account.';
  } finally {
    busy.value = false;
  }
}
</script>

<template>
  <div class="auth-page">
    <h1 class="auth-heading">Create an account,<br />start building your vocabulary.</h1>
    <p class="lead">Free, and takes less than a minute.</p>

    <form class="auth-form" @submit.prevent="submit">
      <p v-if="error" class="form-error" role="alert">{{ error }}</p>

      <label
        >Name
        <input v-model="name" type="text" autocomplete="name" required autofocus />
      </label>
      <label
        >Email
        <input v-model="email" type="email" autocomplete="email" required />
      </label>

      <PasswordField
        v-model="password"
        label="Password"
        autocomplete="new-password"
        minlength="8"
      />
      <PasswordField
        v-model="confirmPassword"
        label="Confirm password"
        autocomplete="new-password"
        minlength="8"
      />

      <button class="btn primary" :disabled="busy">
        {{ busy ? 'Creating account…' : 'Create account' }}
      </button>
    </form>

    <p class="auth-switch">Already have an account? <RouterLink to="/login">Log in</RouterLink></p>
  </div>
</template>