<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useTodos } from '@/composables/useTodos'
import type { Todo, TodoPayload } from '@/services/todosService'
import TodoCard from '@/components/todos/TodoCard.vue'
import TodoDeleteModal from '@/components/todos/TodoDeleteModal.vue'
import TodoFilters from '@/components/todos/TodoFilters.vue'
import TodoFormModal from '@/components/todos/TodoFormModal.vue'
import TodoPagination from '@/components/todos/TodoPagination.vue'
import TodoToast from '@/components/todos/TodoToast.vue'

const {
  loading,
  submitting,
  togglingId,
  deletingId,
  errorMessage,
  searchQuery,
  selectedUserId,
  statusFilter,
  currentPage,
  availableUserIds,
  filteredTodos,
  totalPages,
  paginatedTodos,
  toast,
  dismissToast,
  clearFilters,
  fetchTodos,
  saveTodo,
  toggleTodo,
  deleteTodo,
} = useTodos()

const isFormOpen = ref(false)
const editingTodo = ref<Todo | null>(null)
const todoToDelete = ref<Todo | null>(null)

function openCreate() {
  editingTodo.value = null
  isFormOpen.value = true
}

function openEdit(todo: Todo) {
  editingTodo.value = todo
  isFormOpen.value = true
}

function closeForm() {
  isFormOpen.value = false
  editingTodo.value = null
}

async function handleSave(payload: TodoPayload) {
  const ok = await saveTodo(payload, editingTodo.value?.id ?? null)
  if (ok) closeForm()
}

async function handleConfirmDelete(todo: Todo) {
  const ok = await deleteTodo(todo.id)
  if (ok) todoToDelete.value = null
}

onMounted(fetchTodos)
</script>

<template>
  <section class="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
    <header class="mb-6">
      <p class="mb-1 text-xs font-semibold tracking-wider text-indigo-600 uppercase">
        Módulo CRUD · JSONPlaceholder
      </p>
      <h1 class="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
        Gestión de Tareas
      </h1>
      <p class="mt-1.5 text-sm text-slate-600 sm:text-base">
        Consulta, crea, edita, completa y elimina tareas conectadas a
        <code
          class="rounded-md bg-indigo-50 px-1.5 py-0.5 font-mono text-xs font-medium text-indigo-700"
        >
          /todos
        </code>
        .
      </p>
    </header>

    <TodoFilters
      v-model:search-query="searchQuery"
      v-model:selected-user-id="selectedUserId"
      v-model:status-filter="statusFilter"
      :available-user-ids="availableUserIds"
      :total-results="filteredTodos.length"
      @create="openCreate"
    />

    <div
      v-if="loading"
      class="flex flex-col items-center justify-center gap-3 rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center text-slate-500 shadow-xs"
      role="status"
      aria-live="polite"
    >
      <span
        class="h-8 w-8 animate-spin rounded-full border-3 border-slate-200 border-t-indigo-600"
        aria-hidden="true"
      ></span>
      <p class="text-sm font-medium">Cargando tareas...</p>
    </div>

    <div
      v-else-if="errorMessage"
      class="flex flex-col items-center justify-center gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-6 py-12 text-center text-rose-800"
      role="alert"
    >
      <p class="text-base font-semibold">Error al cargar las tareas</p>
      <p class="text-sm text-rose-700">{{ errorMessage }}</p>
      <button
        type="button"
        class="mt-2 inline-flex cursor-pointer items-center justify-center rounded-lg border border-rose-300 bg-white px-4 py-2 text-sm font-semibold text-rose-700 shadow-xs transition hover:bg-rose-50 focus:ring-2 focus:ring-rose-500 focus:ring-offset-2 focus:outline-none"
        @click="fetchTodos"
      >
        Reintentar
      </button>
    </div>

    <div
      v-else-if="filteredTodos.length === 0"
      class="flex flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center text-slate-600"
    >
      <p class="text-base font-semibold text-slate-900">No se encontraron tareas</p>
      <p class="text-sm text-slate-500">Prueba ajustando los filtros o crea una nueva tarea.</p>
      <button
        v-if="searchQuery || selectedUserId || statusFilter !== 'all'"
        type="button"
        class="mt-2 inline-flex cursor-pointer items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-xs transition hover:bg-slate-50 focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:outline-none"
        @click="clearFilters"
      >
        Limpiar filtros
      </button>
    </div>

    <template v-else>
      <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <TodoCard
          v-for="todo in paginatedTodos"
          :key="todo.id"
          :todo="todo"
          :toggling="togglingId === todo.id"
          :deleting="deletingId === todo.id"
          @toggle="toggleTodo"
          @edit="openEdit"
          @delete="todoToDelete = $event"
        />
      </div>

      <TodoPagination v-model:current-page="currentPage" :total-pages="totalPages" />
    </template>

    <TodoFormModal
      :open="isFormOpen"
      :todo="editingTodo"
      :submitting="submitting"
      @close="closeForm"
      @submit="handleSave"
    />

    <TodoDeleteModal
      :todo="todoToDelete"
      :deleting="deletingId !== null"
      @cancel="todoToDelete = null"
      @confirm="handleConfirmDelete"
    />

    <TodoToast :toast="toast" @dismiss="dismissToast" />
  </section>
</template>
