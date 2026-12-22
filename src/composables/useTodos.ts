import { computed, onUnmounted, reactive, ref, watch } from 'vue'
import { todosService, type Todo, type TodoPayload } from '@/services/todosService'

export type TodoStatusFilter = 'all' | 'completed' | 'pending'

export interface ToastState {
  visible: boolean
  message: string
  type: 'success' | 'error' | 'info'
}

const PAGE_SIZE = 12

export function useTodos() {
  const todos = ref<Todo[]>([])
  const loading = ref(false)
  const submitting = ref(false)
  const togglingId = ref<number | null>(null)
  const deletingId = ref<number | null>(null)
  const errorMessage = ref<string | null>(null)

  const searchQuery = ref('')
  const selectedUserId = ref('')
  const statusFilter = ref<TodoStatusFilter>('all')
  const currentPage = ref(1)

  const toast = reactive<ToastState>({
    visible: false,
    message: '',
    type: 'success',
  })

  let toastTimer: ReturnType<typeof setTimeout> | null = null

  function showToast(message: string, type: ToastState['type'] = 'success') {
    if (toastTimer) {
      clearTimeout(toastTimer)
    }
    toast.message = message
    toast.type = type
    toast.visible = true
    toastTimer = setTimeout(() => {
      toast.visible = false
    }, 3500)
  }

  function dismissToast() {
    if (toastTimer) {
      clearTimeout(toastTimer)
      toastTimer = null
    }
    toast.visible = false
  }

  const availableUserIds = computed(() => {
    const ids = new Set<number>(todos.value.map((todo) => todo.userId))
    return Array.from(ids).sort((a, b) => a - b)
  })

  const filteredTodos = computed(() => {
    const query = searchQuery.value.trim().toLowerCase()
    const userFilter = selectedUserId.value ? Number(selectedUserId.value) : null

    return todos.value.filter((todo) => {
      const matchesUserFilter = userFilter === null || todo.userId === userFilter
      if (!matchesUserFilter) return false

      if (statusFilter.value === 'completed' && !todo.completed) return false
      if (statusFilter.value === 'pending' && todo.completed) return false

      if (!query) return true

      const matchesTitle = todo.title.toLowerCase().includes(query)
      const matchesUserId =
        String(todo.userId) === query || `usuario ${todo.userId}`.includes(query)
      return matchesTitle || matchesUserId
    })
  })

  const totalPages = computed(() => Math.max(1, Math.ceil(filteredTodos.value.length / PAGE_SIZE)))

  const paginatedTodos = computed(() => {
    const start = (currentPage.value - 1) * PAGE_SIZE
    return filteredTodos.value.slice(start, start + PAGE_SIZE)
  })

  watch([searchQuery, selectedUserId, statusFilter], () => {
    currentPage.value = 1
  })

  watch(totalPages, (newTotal) => {
    if (currentPage.value > newTotal) {
      currentPage.value = newTotal
    }
  })

  function clearFilters() {
    searchQuery.value = ''
    selectedUserId.value = ''
    statusFilter.value = 'all'
  }

  function generateUniqueLocalId(suggestedId: number): number {
    const exists = todos.value.some((todo) => todo.id === suggestedId)
    if (!exists) return suggestedId
    const maxId = todos.value.reduce((max, todo) => (todo.id > max ? todo.id : max), 200)
    return maxId + 1
  }

  async function fetchTodos() {
    loading.value = true
    errorMessage.value = null
    try {
      todos.value = await todosService.getAll()
    } catch (err) {
      errorMessage.value =
        err instanceof Error ? err.message : 'No se pudieron cargar las tareas. Intenta nuevamente.'
    } finally {
      loading.value = false
    }
  }

  async function saveTodo(payload: TodoPayload, editingId: number | null): Promise<boolean> {
    submitting.value = true
    try {
      if (editingId === null) {
        const created = await todosService.create(payload)
        const uniqueId = generateUniqueLocalId(created.id)
        const newTodo: Todo = {
          id: uniqueId,
          userId: payload.userId,
          title: payload.title,
          completed: payload.completed,
        }
        todos.value = [newTodo, ...todos.value]
        currentPage.value = 1
        showToast(`Tarea #${newTodo.id} creada correctamente.`, 'success')
      } else {
        let updatedTodo: Todo = { id: editingId, ...payload }

        try {
          const response = await todosService.update(editingId, payload)
          updatedTodo = {
            id: editingId,
            userId: response.userId ?? payload.userId,
            title: response.title ?? payload.title,
            completed: response.completed ?? payload.completed,
          }
        } catch (err) {
          // JSONPlaceholder devuelve 500 al hacer PUT sobre recursos creados localmente (id > 200)
          if (editingId <= 200) {
            throw err
          }
        }

        todos.value = todos.value.map((todo) => (todo.id === editingId ? updatedTodo : todo))
        showToast(`Tarea #${editingId} actualizada correctamente.`, 'success')
      }
      return true
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Ocurrió un error al guardar la tarea.'
      showToast(message, 'error')
      return false
    } finally {
      submitting.value = false
    }
  }

  async function toggleTodo(todo: Todo): Promise<boolean> {
    togglingId.value = todo.id
    const nextCompleted = !todo.completed
    const payload: TodoPayload = {
      userId: todo.userId,
      title: todo.title,
      completed: nextCompleted,
    }

    try {
      try {
        await todosService.update(todo.id, payload)
      } catch (err) {
        // JSONPlaceholder devuelve 500 al hacer PUT sobre recursos creados localmente (id > 200)
        if (todo.id <= 200) {
          throw err
        }
      }

      todos.value = todos.value.map((item) =>
        item.id === todo.id ? { ...item, completed: nextCompleted } : item,
      )
      showToast(
        `Tarea #${todo.id} marcada como ${nextCompleted ? 'completada' : 'pendiente'}.`,
        'success',
      )
      return true
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'No se pudo cambiar el estado de la tarea.'
      showToast(message, 'error')
      return false
    } finally {
      togglingId.value = null
    }
  }

  async function deleteTodo(id: number): Promise<boolean> {
    deletingId.value = id
    try {
      await todosService.remove(id)
      todos.value = todos.value.filter((todo) => todo.id !== id)
      showToast(`Tarea #${id} eliminada correctamente.`, 'info')
      return true
    } catch (err) {
      const message = err instanceof Error ? err.message : 'No se pudo eliminar la tarea.'
      showToast(message, 'error')
      return false
    } finally {
      deletingId.value = null
    }
  }

  onUnmounted(() => {
    if (toastTimer) {
      clearTimeout(toastTimer)
    }
  })

  return {
    todos,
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
  }
}
