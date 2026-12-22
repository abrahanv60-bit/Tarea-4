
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
  <div class="mt-6 flex items-center justify-center gap-4">
    <button
      type="button"
      :disabled="currentPage <= 1"
      class="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-white disabled:cursor-not-allowed disabled:opacity-40"
      @click="emit('update:currentPage', currentPage - 1)"
    >
      Anterior
    </button>

    <span class="text-sm font-medium text-slate-600">
      Página {{ currentPage }} de {{ totalPages }}
    </span>

    <button
      type="button"
      :disabled="currentPage >= totalPages"
      class="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-white disabled:cursor-not-allowed disabled:opacity-40"
      @click="emit('update:currentPage', currentPage + 1)"
    >
      Siguiente
    </button>
  </div>
</template>
