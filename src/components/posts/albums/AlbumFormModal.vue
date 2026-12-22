<script setup lang="ts">
import { onMounted, onUnmounted, reactive, watch } from 'vue'
import type { Album, AlbumPayload } from '@/services/albumsService'

const props = defineProps<{
  open: boolean
  album: Album | null
  submitting?: boolean
}>()

const emit = defineEmits<{
  close: []
  submit: [payload: AlbumPayload]
}>()

const form = reactive({
  userId: 1,
  title: '',
})

const formErrors = reactive({
  userId: '',
  title: '',
})

function resetErrors() {
  formErrors.userId = ''
  formErrors.title = ''
}

watch(
  () => [props.open, props.album] as const,
  ([isOpen, album]) => {
    if (!isOpen) return

    form.userId = album?.userId ?? 1
    form.title = album?.title ?? ''

    resetErrors()
  },
  { immediate: true },
)

function validate(): boolean {
  resetErrors()

  let valid = true

  if (!Number.isInteger(form.userId) || form.userId < 1) {
    formErrors.userId = 'Ingresa un ID de usuario válido.'
    valid = false
  }

  if (form.title.trim().length < 3) {
    formErrors.title = 'El título debe tener al menos 3 caracteres.'
    valid = false
  }

  return valid
}

function handleSubmit() {
  if (!validate()) return

  emit('submit', {
    userId: Number(form.userId),
    title: form.title.trim(),
  })
}

function handleClose() {
  if (!props.submitting) emit('close')
}

function handleKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape' && props.open) {
    handleClose()
  }
}

onMounted(() => window.addEventListener('keydown', handleKeydown))
onUnmounted(() => window.removeEventListener('keydown', handleKeydown))
</script>

<template>
  <div
    v-if="open"
    class="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm"
    role="dialog"
    aria-modal="true"
    @click.self="handleClose"
  >
    <div class="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
      <div class="mb-5 flex items-center justify-between gap-3">
        <h2 class="text-lg font-semibold text-slate-900">
          {{ album ? `Editar álbum #${album.id}` : 'Crear nuevo álbum' }}
        </h2>

        <button
          type="button"
          :disabled="submitting"
          class="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100"
          @click="handleClose"
        >
          ✕
        </button>
      </div>

      <form class="space-y-4" novalidate @submit.prevent="handleSubmit">
        <div class="space-y-1.5">
          <label for="album-user-id" class="block text-sm font-medium text-slate-700">
            ID de usuario
          </label>

          <input
            id="album-user-id"
            v-model.number="form.userId"
            type="number"
            min="1"
            step="1"
            class="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm"
          />

          <p v-if="formErrors.userId" class="text-xs text-rose-600">
            {{ formErrors.userId }}
          </p>
        </div>

        <div class="space-y-1.5">
          <label for="album-title" class="block text-sm font-medium text-slate-700"> Título </label>

          <input
            id="album-title"
            v-model="form.title"
            type="text"
            class="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm"
            placeholder="Escribe el título del álbum"
          />

          <p v-if="formErrors.title" class="text-xs text-rose-600">
            {{ formErrors.title }}
          </p>
        </div>

        <div class="flex items-center justify-end gap-2.5 pt-2">
          <button
            type="button"
            class="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            :disabled="submitting"
            @click="handleClose"
          >
            Cancelar
          </button>

          <button
            type="submit"
            class="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
            :disabled="submitting"
          >
            {{ submitting ? 'Guardando...' : album ? 'Guardar cambios' : 'Crear álbum' }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>
