<script setup lang="ts">
import type { Todo } from '@/services/todosService'

defineProps<{
  todo: Todo
  toggling?: boolean
  deleting?: boolean
}>()

const emit = defineEmits<{
  toggle: [todo: Todo]
  edit: [todo: Todo]
  delete: [todo: Todo]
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
        #{{ todo.id }}
      </span>
      <span
        class="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600"
      >
        Usuario {{ todo.userId }}
      </span>
      <span
        class="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold"
        :class="todo.completed ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'"
      >
        {{ todo.completed ? 'Completada' : 'Pendiente' }}
      </span>
      <span
        v-if="todo.id > 200"
        class="inline-flex items-center rounded-full bg-sky-50 px-2.5 py-0.5 text-xs font-semibold text-sky-700"
      >
        Local
      </span>
    </div>

    <div class="mb-4 flex flex-1 items-start gap-3">
      <input
        :id="`todo-check-${todo.id}`"
        type="checkbox"
        :checked="todo.completed"
        :disabled="toggling || deleting"
        :aria-label="
          todo.completed
            ? `Marcar tarea #${todo.id} como pendiente`
            : `Marcar tarea #${todo.id} como completada`
        "
        class="mt-1 h-4 w-4 shrink-0 cursor-pointer rounded border-slate-300 text-indigo-600 accent-indigo-600 focus:ring-2 focus:ring-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
        @change="emit('toggle', todo)"
      />
      <label
        :for="`todo-check-${todo.id}`"
        class="cursor-pointer text-sm leading-relaxed font-medium transition select-none"
        :class="todo.completed ? 'text-slate-400 line-through' : 'text-slate-900'"
      >
        {{ todo.title }}
      </label>
    </div>

    <footer class="flex items-center justify-end gap-2 border-t border-slate-100 pt-3">
      <button
        type="button"
        class="inline-flex cursor-pointer items-center justify-center rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 focus:ring-2 focus:ring-indigo-500 focus:ring-offset-1 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
        :disabled="toggling || deleting"
        @click="emit('edit', todo)"
      >
        Editar
      </button>
      <button
        type="button"
        class="inline-flex cursor-pointer items-center justify-center rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-rose-700 focus:ring-2 focus:ring-rose-500 focus:ring-offset-1 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
        :disabled="deleting || toggling"
        @click="emit('delete', todo)"
      >
        {{ deleting ? 'Eliminando...' : 'Eliminar' }}
      </button>
    </footer>
  </article>
</template>
