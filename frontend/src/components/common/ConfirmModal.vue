<template>
  <Teleport to="body">
    <div
      v-if="show"
      class="modal-backdrop"
      @click.self="$emit('cancel')"
      @keydown.esc="$emit('cancel')"
    >
      <section
        class="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        aria-describedby="modal-message"
      >
        <div class="modal-icon" aria-hidden="true">!</div>
        <h2 id="modal-title">{{ title }}</h2>
        <p id="modal-message">{{ message }}</p>
        <div class="modal-actions">
          <button ref="cancelBtn" class="btn secondary" @click="$emit('cancel')">Cancel</button
          ><button class="btn danger" @click="$emit('confirm')">Delete word</button>
        </div>
      </section>
    </div>
  </Teleport>
</template>
<script setup>
import { nextTick, ref, watch } from 'vue';
const props = defineProps({
  show: Boolean,
  title: { default: 'Delete this vocabulary?' },
  message: { default: 'This action cannot be undone.' },
});
defineEmits(['confirm', 'cancel']);
const cancelBtn = ref(null);
// Move keyboard focus into the dialog when it opens, so keyboard/screen-reader
// users aren't left focused on a "Delete" button that's now hidden behind it.
watch(
  () => props.show,
  async (isOpen) => {
    if (isOpen) {
      await nextTick();
      cancelBtn.value?.focus();
    }
  },
);
</script>
