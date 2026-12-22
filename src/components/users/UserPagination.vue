<script setup lang="ts">
defineProps<{
  currentPage: number
  totalPages: number
}>()

const emit = defineEmits<{
  'update:currentPage': [page: number]
}>()
</script>

<template>
  <nav class="mt-8 flex items-center justify-center gap-4" aria-label="Paginación de usuarios">
    <button
      type="button"
      class="inline-flex cursor-pointer items-center justify-center rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 shadow-xs transition hover:bg-slate-50 focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
      :disabled="currentPage <= 1"
      @click="emit('update:currentPage', currentPage - 1)"
    >
      Anterior
    </button>

    <span class="text-sm text-slate-600">
      Página <strong class="font-semibold text-slate-900">{{ currentPage }}</strong> de
      <strong class="font-semibold text-slate-900">{{ totalPages }}</strong>
    </span>

    <button
      type="button"
      class="inline-flex cursor-pointer items-center justify-center rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 shadow-xs transition hover:bg-slate-50 focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
      :disabled="currentPage >= totalPages"
      @click="emit('update:currentPage', currentPage + 1)"
    >
      Siguiente
    </button>
  </nav>
</template>
