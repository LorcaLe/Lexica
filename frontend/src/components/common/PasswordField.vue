<script setup>
import { ref } from 'vue';

defineProps({
  modelValue: { type: String, default: '' },
  label: { type: String, required: true },
  autocomplete: { type: String, default: 'current-password' },
  minlength: { type: [String, Number], default: undefined },
  autofocus: { type: Boolean, default: false },
});
defineEmits(['update:modelValue']);

const visible = ref(false);
</script>

<template>
  <label>
    {{ label }}
    <div class="password-field">
      <input
        :value="modelValue"
        @input="$emit('update:modelValue', $event.target.value)"
        :type="visible ? 'text' : 'password'"
        :autocomplete="autocomplete"
        :minlength="minlength"
        :autofocus="autofocus"
        required
      />
      <button
        type="button"
        class="toggle-visibility"
        @click="visible = !visible"
        :aria-label="visible ? 'Hide password' : 'Show password'"
        :aria-pressed="visible"
      >
        <!-- Feather icons (MIT licensed): eye / eye-off -->
        <svg
          v-if="!visible"
          viewBox="0 0 24 24"
          width="18"
          height="18"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
          <circle cx="12" cy="12" r="3" />
        </svg>
        <svg
          v-else
          viewBox="0 0 24 24"
          width="18"
          height="18"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <path
            d="M17.94 17.94A10.94 10.94 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A10.94 10.94 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"
          />
          <line x1="1" y1="1" x2="23" y2="23" />
        </svg>
      </button>
    </div>
  </label>
</template>
