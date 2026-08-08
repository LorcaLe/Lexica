import { defineStore } from 'pinia';

export const useToastStore = defineStore('toast', {
  state: () => ({ items: [] }),
  actions: {
    show(message, type = 'success') {
      const id = Date.now();
      this.items.push({ id, message, type });
      setTimeout(() => (this.items = this.items.filter((x) => x.id !== id)), 3500);
    },
    remove(id) {
      this.items = this.items.filter((x) => x.id !== id);
    },
  },
});
