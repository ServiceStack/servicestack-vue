<template>
    <div ref="el" role="alert" class="flex-1 flex flex-wrap items-center justify-end gap-2">
        <span class="flex-1 text-sm font-medium text-gray-900 dark:text-gray-100">Discard changes?</span>
        <SecondaryButton type="button" @click="$emit('keep')">Keep editing</SecondaryButton>
        <PrimaryButton type="button" color="red" @click="$emit('discard')">Discard</PrimaryButton>
    </div>
</template>

<script setup lang="ts">
/** Asks before closing a form that's been edited, in place of its buttons */
import { onMounted, onUnmounted, ref } from 'vue'
import PrimaryButton from '../PrimaryButton.vue'
import SecondaryButton from '../SecondaryButton.vue'

defineEmits<{ (e: 'keep'): void, (e: 'discard'): void }>()

const el = ref<HTMLElement>()
let prev: Element | null = null
onMounted(() => {
    prev = document.activeElement
    el.value?.querySelector('button')?.focus()
})
onUnmounted(() => {
    if (prev instanceof HTMLElement && prev.isConnected) prev.focus()
})
</script>
