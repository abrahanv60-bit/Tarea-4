<script setup lang="ts">
import type { ToastState } from '@/composables/useUsers'

defineProps<{
  toast: ToastState
}>()

const emit = defineEmits<{
  dismiss: []
}>()

const toneClasses: Record<ToastState['type'], string> = {
  success: 'bg-emerald-600 text-white',
  error: 'bg-rose-600 text-white',
  info: 'bg-slate-800 text-white',
}
</script>

<template>
  <Transition
    enter-active-class="transition duration-200 ease-out"
    enter-from-class="translate-y-2 opacity-0"
    enter-to-class="translate-y-0 opacity-100"
    leave-active-class="transition duration-150 ease-in"
    leave-from-class="translate-y-0 opacity-100"
    leave-to-class="translate-y-2 opacity-0"
  >
    <div
      v-if="toast.visible"
      class="fixed right-4 bottom-4 left-4 z-50 flex items-center justify-between gap-3 rounded-xl px-4 py-3 text-sm font-medium shadow-lg sm:left-auto sm:max-w-sm"
      :class="toneClasses[toast.type]"
      role="status"
      aria-live="polite"
    >
      <span>{{ toast.message }}</span>
      <button
        type="button"
        class="inline-flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-md opacity-80 transition hover:bg-white/15 hover:opacity-100 focus:outline-none"
        aria-label="Cerrar alerta"
        @click="emit('dismiss')"
      >
        ✕
      </button>
    </div>
  </Transition>
</template>
