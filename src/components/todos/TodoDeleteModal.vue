<script setup lang="ts">
import { onMounted, onUnmounted } from 'vue'
import type { Todo } from '@/services/todosService'

const props = defineProps<{
  todo: Todo | null
  deleting?: boolean
}>()

const emit = defineEmits<{
  cancel: []
  confirm: [todo: Todo]
}>()

function handleCancel() {
  if (props.deleting) return
  emit('cancel')
}

function handleConfirm() {
  if (!props.todo || props.deleting) return
  emit('confirm', props.todo)
}

function handleKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape' && props.todo) {
    handleCancel()
  }
}

onMounted(() => window.addEventListener('keydown', handleKeydown))
onUnmounted(() => window.removeEventListener('keydown', handleKeydown))
</script>

<template>
  <div
    v-if="todo"
    class="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm"
    role="alertdialog"
    aria-modal="true"
    aria-labelledby="todo-delete-modal-title"
    @click.self="handleCancel"
  >
    <div class="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
      <div class="mb-3 flex items-center justify-between gap-3">
        <h2 id="todo-delete-modal-title" class="text-lg font-semibold text-slate-900">
          Eliminar tarea
        </h2>
        <button
          type="button"
          class="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 focus:ring-2 focus:ring-indigo-500 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
          aria-label="Cerrar confirmación"
          :disabled="deleting"
          @click="handleCancel"
        >
          ✕
        </button>
      </div>

      <p class="mb-6 text-sm leading-relaxed text-slate-600">
        ¿Seguro que deseas eliminar la tarea
        <strong class="font-semibold text-slate-900">#{{ todo.id }}</strong> ("{{ todo.title }}")?
        Esta acción la removerá de la lista.
      </p>

      <div class="flex items-center justify-end gap-2.5">
        <button
          type="button"
          class="inline-flex cursor-pointer items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
          :disabled="deleting"
          @click="handleCancel"
        >
          Cancelar
        </button>
        <button
          type="button"
          class="inline-flex cursor-pointer items-center justify-center rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-rose-700 focus:ring-2 focus:ring-rose-500 focus:ring-offset-2 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
          :disabled="deleting"
          @click="handleConfirm"
        >
          {{ deleting ? 'Eliminando...' : 'Sí, eliminar' }}
        </button>
      </div>
    </div>
  </div>
</template>
