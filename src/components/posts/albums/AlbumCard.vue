<script setup lang="ts">
import type { Album } from '@/services/albumsService'

defineProps<{ album: Album; deleting?: boolean }>()

const emit = defineEmits<{
  edit: [album: Album]
  delete: [album: Album]
}>()
</script>

<template>
  <article
    class="group flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md"
  >
    <div class="mb-3 flex flex-wrap items-center gap-1.5">
      <span
        class="inline-flex items-center rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700"
      >
        #{{ album.id }}
      </span>

      <span
        class="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600"
      >
        Usuario {{ album.userId }}
      </span>

      <span
        v-if="album.id > 100"
        class="inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700"
      >
        Local
      </span>
    </div>

    <h2 class="mb-4 flex-1 text-base leading-snug font-semibold text-slate-900 capitalize">
      {{ album.title }}
    </h2>

    <footer class="flex items-center justify-end gap-2 border-t border-slate-100 pt-3">
      <button
        type="button"
        class="inline-flex cursor-pointer items-center justify-center rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
        @click="emit('edit', album)"
      >
        Editar
      </button>

      <button
        type="button"
        class="inline-flex cursor-pointer items-center justify-center rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-50"
        :disabled="deleting"
        @click="emit('delete', album)"
      >
        {{ deleting ? 'Eliminando...' : 'Eliminar' }}
      </button>
    </footer>
  </article>
</template>
