
<script setup lang="ts">
import type { Comment } from '@/services/commentsService'

defineProps<{
  comment: Comment
  deleting?: boolean
}>()

const emit = defineEmits<{
  edit: [comment: Comment]
  delete: [comment: Comment]
}>()
</script>

<template>
  <article class="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
    <div class="mb-3 flex items-center justify-between">
      <span class="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
        Comentario #{{ comment.id }}
      </span>

      <span
        v-if="comment.id > 500"
        class="rounded-full bg-amber-50 px-2 py-1 text-xs font-medium text-amber-700"
      >
        Local
      </span>
    </div>

    <p class="mb-2 text-xs font-medium text-slate-500">
      Publicación #{{ comment.postId }}
    </p>

    <h3 class="text-base font-semibold text-slate-900">
      {{ comment.name }}
    </h3>

    <p class="mt-1 text-sm text-indigo-600">
      {{ comment.email }}
    </p>

    <p class="mt-3 text-sm leading-6 text-slate-600">
      {{ comment.body }}
    </p>

    <div class="mt-5 flex justify-end gap-2 border-t border-slate-100 pt-4">
      <button
        type="button"
        class="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
        @click="emit('edit', comment)"
      >
        Editar
      </button>

      <button
        type="button"
        class="rounded-lg bg-rose-600 px-3 py-2 text-sm font-medium text-white hover:bg-rose-700 disabled:opacity-50"
        :disabled="deleting"
        @click="emit('delete', comment)"
      >
        {{ deleting ? 'Eliminando...' : 'Eliminar' }}
      </button>
    </div>
  </article>
</template>
