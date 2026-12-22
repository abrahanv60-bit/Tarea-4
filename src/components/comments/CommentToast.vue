
<script setup lang="ts">
import type { ToastState } from '@/composables/useComments'

defineProps<{
  toast: ToastState
}>()

const emit = defineEmits<{
  dismiss: []
}>()
</script>

<template>
  <Transition
    enter-active-class="transition duration-300 ease-out"
    enter-from-class="translate-y-3 opacity-0"
    enter-to-class="translate-y-0 opacity-100"
    leave-active-class="transition duration-200 ease-in"
    leave-from-class="translate-y-0 opacity-100"
    leave-to-class="translate-y-3 opacity-0"
  >
    <div
      v-if="toast.visible"
      class="fixed bottom-5 right-5 z-[60] flex max-w-sm items-center gap-3 rounded-xl px-5 py-4 text-sm font-medium text-white shadow-lg"
      :class="{
        'bg-emerald-600': toast.type === 'success',
        'bg-rose-600': toast.type === 'error',
        'bg-indigo-600': toast.type === 'info',
      }"
      role="status"
    >
      <span>{{ toast.message }}</span>

      <button
        type="button"
        class="ml-2 text-lg opacity-80 hover:opacity-100"
        aria-label="Cerrar mensaje"
        @click="emit('dismiss')"
      >
        &times;
      </button>
    </div>
  </Transition>
</template>
