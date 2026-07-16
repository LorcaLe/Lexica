<script setup>import { useToastStore } from '../../stores/toast'; const toast = useToastStore();</script>
<template>
    <div class="toasts">
        <TransitionGroup name="toast">
            <div v-for="item in toast.items" :key="item.id" class="toast" :class="item.type"><span>{{ item.type ===
                'success' ? '✓' : item.type === 'error' ? '!' : 'i' }}</span>{{ item.message }}<button
                    @click="toast.remove(item.id)">×</button></div>
        </TransitionGroup>
    </div>
</template>
