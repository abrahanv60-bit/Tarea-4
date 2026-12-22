
<script setup lang="ts">
import type { Comment } from '@/services/commentsService'

defineProps<{
  comment: Comment | null
  deleting: boolean
}>()

const emit = defineEmits<{
  cancel: []
  confirm: [comment: Comment]
}>()
</script>

<template>
  <div
    v-if="comment"
    class="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
    @click.self="emit('cancel')"
  >
    <div class="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
      <h2 class="text-xl font-bold text-slate-900">
        Eliminar comentario
      </h2>

      <p class="mt-3 text-sm leading-6 text-slate-600">
        ¿Estás seguro de que deseas eliminar el comentario
        <strong>#{{ comment.id }}</strong>?
        Esta acción no se puede deshacer.
      </p>

      <div class="mt-6 flex justify-end gap-3">
        <button
          type="button"
          class="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          @click="emit('cancel')"
        >
          Cancelar
        </button>

        <button
          type="button"
          :disabled="deleting"
          class="rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700 disabled:opacity-50"
          @click="emit('confirm', comment)"
        >
          {{ deleting ? 'Eliminando...' : 'Sí, eliminar' }}
        </button>
      </div>
    </div>
  </div>
</template>
