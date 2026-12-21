<script setup lang="ts">
import { onMounted, onUnmounted, reactive, watch } from 'vue'
import type { Post, PostPayload } from '@/services/postsService'

const props = defineProps<{
  open: boolean
  post: Post | null
  submitting?: boolean
}>()

const emit = defineEmits<{
  close: []
  submit: [payload: PostPayload]
}>()

const form = reactive({
  userId: 1,
  title: '',
  body: '',
})

const formErrors = reactive({
  userId: '',
  title: '',
  body: '',
})

function resetErrors() {
  formErrors.userId = ''
  formErrors.title = ''
  formErrors.body = ''
}

watch(
  () => [props.open, props.post] as const,
  ([isOpen, post]) => {
    if (!isOpen) return
    form.userId = post?.userId ?? 1
    form.title = post?.title ?? ''
    form.body = post?.body ?? ''
    resetErrors()
  },
  { immediate: true },
)

function validate(): boolean {
  resetErrors()
  let valid = true

  if (!Number.isInteger(form.userId) || form.userId < 1) {
    formErrors.userId = 'Ingresa un ID de usuario válido (número entero mayor o igual a 1).'
    valid = false
  }

  if (form.title.trim().length < 3) {
    formErrors.title = 'El título es obligatorio y debe tener al menos 3 caracteres.'
    valid = false
  }

  if (form.body.trim().length < 5) {
    formErrors.body = 'El contenido es obligatorio y debe tener al menos 5 caracteres.'
    valid = false
  }

  return valid
}

function handleSubmit() {
  if (!validate()) return
  emit('submit', {
    userId: Number(form.userId),
    title: form.title.trim(),
    body: form.body.trim(),
  })
}

function handleClose() {
  if (props.submitting) return
  emit('close')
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
    aria-labelledby="form-modal-title"
    @click.self="handleClose"
  >
    <div class="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
      <div class="mb-5 flex items-center justify-between gap-3">
        <h2 id="form-modal-title" class="text-lg font-semibold text-slate-900">
          {{ post ? `Editar post #${post.id}` : 'Crear nuevo post' }}
        </h2>
        <button
          type="button"
          class="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 focus:ring-2 focus:ring-indigo-500 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
          aria-label="Cerrar modal"
          :disabled="submitting"
          @click="handleClose"
        >
          ✕
        </button>
      </div>

      <form class="space-y-4" novalidate @submit.prevent="handleSubmit">
        <div class="space-y-1.5">
          <label for="post-user-id" class="block text-sm font-medium text-slate-700">
            ID de usuario
          </label>
          <input
            id="post-user-id"
            v-model.number="form.userId"
            type="number"
            min="1"
            step="1"
            class="w-full rounded-lg border bg-white px-3.5 py-2 text-sm text-slate-900 transition focus:ring-2 focus:outline-none"
            :class="
              formErrors.userId
                ? 'border-rose-500 focus:border-rose-500 focus:ring-rose-500/20'
                : 'border-slate-300 focus:border-indigo-500 focus:ring-indigo-500/20'
            "
            required
          />
          <p v-if="formErrors.userId" class="text-xs font-medium text-rose-600">
            {{ formErrors.userId }}
          </p>
        </div>

        <div class="space-y-1.5">
          <label for="post-title" class="block text-sm font-medium text-slate-700">Título</label>
          <input
            id="post-title"
            v-model="form.title"
            type="text"
            class="w-full rounded-lg border bg-white px-3.5 py-2 text-sm text-slate-900 placeholder-slate-400 transition focus:ring-2 focus:outline-none"
            :class="
              formErrors.title
                ? 'border-rose-500 focus:border-rose-500 focus:ring-rose-500/20'
                : 'border-slate-300 focus:border-indigo-500 focus:ring-indigo-500/20'
            "
            placeholder="Escribe el título del post"
            required
          />
          <p v-if="formErrors.title" class="text-xs font-medium text-rose-600">
            {{ formErrors.title }}
          </p>
        </div>

        <div class="space-y-1.5">
          <label for="post-body" class="block text-sm font-medium text-slate-700">Contenido</label>
          <textarea
            id="post-body"
            v-model="form.body"
            rows="5"
            class="w-full rounded-lg border bg-white px-3.5 py-2 text-sm text-slate-900 placeholder-slate-400 transition focus:ring-2 focus:outline-none"
            :class="
              formErrors.body
                ? 'border-rose-500 focus:border-rose-500 focus:ring-rose-500/20'
                : 'border-slate-300 focus:border-indigo-500 focus:ring-indigo-500/20'
            "
            placeholder="Escribe el contenido de la publicación..."
            required
          ></textarea>
          <p v-if="formErrors.body" class="text-xs font-medium text-rose-600">
            {{ formErrors.body }}
          </p>
        </div>

        <div class="flex items-center justify-end gap-2.5 pt-2">
          <button
            type="button"
            class="inline-flex cursor-pointer items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
            :disabled="submitting"
            @click="handleClose"
          >
            Cancelar
          </button>
          <button
            type="submit"
            class="inline-flex cursor-pointer items-center justify-center rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-700 focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
            :disabled="submitting"
          >
            {{ submitting ? 'Guardando...' : post ? 'Guardar cambios' : 'Crear post' }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>
