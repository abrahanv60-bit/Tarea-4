
<script setup lang="ts">
import { reactive, watch, computed } from 'vue'
import type { Comment, CommentPayload } from '@/services/commentsService'

const props = defineProps<{
  open: boolean
  comment: Comment | null
  submitting: boolean
}>()

const emit = defineEmits<{
  close: []
  submit: [payload: CommentPayload]
}>()

const form = reactive({
  postId: 1,
  name: '',
  email: '',
  body: '',
})

const isEditing = computed(() => props.comment !== null)

watch(
  () => [props.open, props.comment] as const,
  () => {
    if (props.open) {
      if (props.comment) {
        form.postId = props.comment.postId
        form.name = props.comment.name
        form.email = props.comment.email
        form.body = props.comment.body
      } else {
        form.postId = 1
        form.name = ''
        form.email = ''
        form.body = ''
      }
    }
  },
  { immediate: true },
)

const isValid = computed(() => {
  return (
    Number.isInteger(form.postId) &&
    form.postId >= 1 &&
    form.name.trim().length >= 3 &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email) &&
    form.body.trim().length >= 5
  )
})

function handleSubmit() {
  if (!isValid.value || props.submitting) return

  emit('submit', {
    postId: form.postId,
    name: form.name.trim(),
    email: form.email.trim(),
    body: form.body.trim(),
  })
}
</script>

<template>
  <div
    v-if="open"
    class="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
    @click.self="emit('close')"
  >
    <div class="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
      <div class="mb-5 flex items-center justify-between">
        <h2 class="text-xl font-bold text-slate-900">
          {{ isEditing ? 'Editar comentario' : 'Nuevo comentario' }}
        </h2>

        <button
          type="button"
          class="text-2xl text-slate-400 hover:text-slate-700"
          @click="emit('close')"
        >
          &times;
        </button>
      </div>

      <form class="space-y-4" @submit.prevent="handleSubmit">
        <div>
          <label class="mb-1 block text-sm font-medium text-slate-700">
            ID de publicación
          </label>
          <input
            v-model.number="form.postId"
            type="number"
            min="1"
            required
            class="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-indigo-500"
          />
        </div>

        <div>
          <label class="mb-1 block text-sm font-medium text-slate-700">
            Nombre
          </label>
          <input
            v-model="form.name"
            type="text"
            minlength="3"
            required
            placeholder="Escribe el nombre del comentario"
            class="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-indigo-500"
          />
        </div>

        <div>
          <label class="mb-1 block text-sm font-medium text-slate-700">
            Correo electrónico
          </label>
          <input
            v-model="form.email"
            type="email"
            required
            placeholder="ejemplo@correo.com"
            class="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-indigo-500"
          />
        </div>

        <div>
          <label class="mb-1 block text-sm font-medium text-slate-700">
            Contenido del comentario
          </label>
          <textarea
            v-model="form.body"
            rows="4"
            minlength="5"
            required
            placeholder="Escribe el contenido del comentario..."
            class="w-full resize-y rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-indigo-500"
          ></textarea>
        </div>

        <div class="flex justify-end gap-3 border-t border-slate-100 pt-4">
          <button
            type="button"
            class="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            @click="emit('close')"
          >
            Cancelar
          </button>

          <button
            type="submit"
            :disabled="!isValid || submitting"
            class="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {{ submitting ? 'Guardando...' : isEditing ? 'Guardar cambios' : 'Crear comentario' }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>
