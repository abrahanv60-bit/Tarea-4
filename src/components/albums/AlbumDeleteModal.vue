<script setup lang="ts">
import { onMounted, onUnmounted } from 'vue'
import type { Album } from '@/services/albumsService'

const props = defineProps<{
  album: Album | null
  deleting?: boolean
}>()

const emit = defineEmits<{
  cancel: []
  confirm: [album: Album]
}>()

function handleCancel() {
  if (!props.deleting) emit('cancel')
}

function handleConfirm() {
  if (props.album && !props.deleting) {
    emit('confirm', props.album)
  }
}

function handleKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape' && props.album) {
    handleCancel()
  }
}

onMounted(() => window.addEventListener('keydown', handleKeydown))
onUnmounted(() => window.removeEventListener('keydown', handleKeydown))
</script>

<template>
  <div
    v-if="album"
    class="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm"
    role="alertdialog"
    aria-modal="true"
    @click.self="handleCancel"
  >
    <div class="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
      <div class="mb-3 flex items-center justify-between gap-3">
        <h2 class="text-lg font-semibold text-slate-900">Eliminar álbum</h2>

        <button
          type="button"
          :disabled="deleting"
          class="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100"
          @click="handleCancel"
        >
          ✕
        </button>
      </div>

      <p class="mb-6 text-sm leading-relaxed text-slate-600">
        ¿Seguro que deseas eliminar el álbum
        <strong class="font-semibold text-slate-900">#{{ album.id }}</strong>
        ("{{ album.title }}")? Esta acción lo removerá de la lista.
      </p>

      <div class="flex items-center justify-end gap-2.5">
        <button
          type="button"
          class="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          :disabled="deleting"
          @click="handleCancel"
        >
          Cancelar
        </button>

        <button
          type="button"
          class="rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700 disabled:opacity-50"
          :disabled="deleting"
          @click="handleConfirm"
        >
          {{ deleting ? 'Eliminando...' : 'Sí, eliminar' }}
        </button>
      </div>
    </div>
  </div>
</template>
