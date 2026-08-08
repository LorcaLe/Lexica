<script setup>
import { useToastStore } from '../../stores/toast';
const toast = useToastStore();
</script>
<template>
  <div class="toasts" role="status" aria-live="polite" aria-atomic="false">
    <TransitionGroup name="toast">
      <div v-for="item in toast.items" :key="item.id" class="toast" :class="item.type">
        <span aria-hidden="true">{{
          item.type === 'success' ? '✓' : item.type === 'error' ? '!' : 'i'
        }}</span
        >{{ item.message
        }}<button
          @click="toast.remove(item.id)"
          :aria-label="`Dismiss notification: ${item.message}`"
        >
          ×
        </button>
      </div>
    </TransitionGroup>
  </div>
</template>
