<script setup lang="ts">
import type { TodoStatusFilter } from '@/composables/useTodos'

defineProps<{
  searchQuery: string
  selectedUserId: string
  statusFilter: TodoStatusFilter
  availableUserIds: number[]
  totalResults: number
}>()

const emit = defineEmits<{
  'update:searchQuery': [value: string]
  'update:selectedUserId': [value: string]
  'update:statusFilter': [value: TodoStatusFilter]
  create: []
}>()

const statusOptions: { value: TodoStatusFilter; label: string }[] = [
  { value: 'all', label: 'Todas' },
  { value: 'pending', label: 'Pendientes' },
  { value: 'completed', label: 'Completadas' },
]

function onSearchInput(event: Event) {
  emit('update:searchQuery', (event.target as HTMLInputElement).value)
}

function onUserChange(event: Event) {
  emit('update:selectedUserId', (event.target as HTMLSelectElement).value)
}
</script>

<template>
  <div
    class="mb-6 flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs lg:flex-row lg:flex-wrap lg:items-center"
  >
    <div class="min-w-0 flex-1">
      <label for="todo-search" class="sr-only">Buscar por título o ID de usuario</label>
      <input
        id="todo-search"
        :value="searchQuery"
        type="search"
        class="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder-slate-400 transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
        placeholder="Buscar por título o ID de usuario (ej. 3)..."
        @input="onSearchInput"
      />
    </div>

    <div class="flex flex-wrap items-center gap-3">
      <div class="flex items-center gap-2">
        <label for="todo-user-filter" class="text-sm font-medium text-slate-600">Usuario:</label>
        <select
          id="todo-user-filter"
          :value="selectedUserId"
          class="min-w-36 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
          @change="onUserChange"
        >
          <option value="">Todos</option>
          <option v-for="uid in availableUserIds" :key="uid" :value="String(uid)">
            Usuario #{{ uid }}
          </option>
        </select>
      </div>

      <div
        class="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-0.5"
        role="group"
        aria-label="Filtrar por estado"
      >
        <button
          v-for="option in statusOptions"
          :key="option.value"
          type="button"
          class="cursor-pointer rounded-md px-3 py-1.5 text-xs font-semibold transition focus:ring-2 focus:ring-indigo-500 focus:outline-none"
          :class="
            statusFilter === option.value
              ? 'bg-white text-indigo-700 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          "
          @click="emit('update:statusFilter', option.value)"
        >
          {{ option.label }}
        </button>
      </div>
    </div>

    <div class="flex items-center justify-between gap-3 lg:ml-auto lg:justify-end">
      <span
        class="inline-flex items-center rounded-full border border-slate-200 bg-slate-100 px-3 py-1 text-xs font-semibold whitespace-nowrap text-slate-600"
        aria-live="polite"
      >
        {{ totalResults }} {{ totalResults === 1 ? 'tarea' : 'tareas' }}
      </span>
      <button
        type="button"
        class="inline-flex cursor-pointer items-center justify-center rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold whitespace-nowrap text-white shadow-xs transition hover:bg-indigo-700 focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:outline-none active:bg-indigo-800"
        @click="emit('create')"
      >
        + Nueva Tarea
      </button>
    </div>
  </div>
</template>
