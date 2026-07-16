<template>
    <Teleport to="body">
        <div v-if="show" class="modal-backdrop" @click.self="$emit('cancel')">
            <section class="modal">
                <div class="modal-icon">!</div>
                <h2>{{ title }}</h2>
                <p>{{ message }}</p>
                <div class="modal-actions"><button class="btn secondary" @click="$emit('cancel')">Cancel</button><button
                        class="btn danger" @click="$emit('confirm')">Delete word</button></div>
            </section>
        </div>
    </Teleport>
</template>
<script
    setup>    defineProps({ show: Boolean, title: { default: 'Delete this vocabulary?' }, message: { default: 'This action cannot be undone.' } }); defineEmits(['confirm', 'cancel']);</script>
