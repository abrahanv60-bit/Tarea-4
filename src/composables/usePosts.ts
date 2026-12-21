import { computed, onUnmounted, reactive, ref, watch } from 'vue'
import { postsService, type Post, type PostPayload } from '@/services/postsService'

export interface ToastState {
  visible: boolean
  message: string
  type: 'success' | 'error' | 'info'
}

const PAGE_SIZE = 10

export function usePosts() {
  const posts = ref<Post[]>([])
  const loading = ref(false)
  const submitting = ref(false)
  const deletingId = ref<number | null>(null)
  const errorMessage = ref<string | null>(null)

  const searchQuery = ref('')
  const selectedUserId = ref('')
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
    const ids = new Set<number>(posts.value.map((post) => post.userId))
    return Array.from(ids).sort((a, b) => a - b)
  })

  const filteredPosts = computed(() => {
    const query = searchQuery.value.trim().toLowerCase()
    const userFilter = selectedUserId.value ? Number(selectedUserId.value) : null

    return posts.value.filter((post) => {
      const matchesUserFilter = userFilter === null || post.userId === userFilter
      if (!matchesUserFilter) return false

      if (!query) return true

      const matchesTitle = post.title.toLowerCase().includes(query)
      const matchesUserId =
        String(post.userId) === query || `usuario ${post.userId}`.includes(query)
      return matchesTitle || matchesUserId
    })
  })

  const totalPages = computed(() => Math.max(1, Math.ceil(filteredPosts.value.length / PAGE_SIZE)))

  const paginatedPosts = computed(() => {
    const start = (currentPage.value - 1) * PAGE_SIZE
    return filteredPosts.value.slice(start, start + PAGE_SIZE)
  })

  watch([searchQuery, selectedUserId], () => {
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
  }

  function generateUniqueLocalId(suggestedId: number): number {
    const exists = posts.value.some((post) => post.id === suggestedId)
    if (!exists) return suggestedId
    const maxId = posts.value.reduce((max, post) => (post.id > max ? post.id : max), 100)
    return maxId + 1
  }

  async function fetchPosts() {
    loading.value = true
    errorMessage.value = null
    try {
      posts.value = await postsService.getAll()
    } catch (err) {
      errorMessage.value =
        err instanceof Error ? err.message : 'No se pudieron cargar los posts. Intenta nuevamente.'
    } finally {
      loading.value = false
    }
  }

  async function savePost(payload: PostPayload, editingId: number | null): Promise<boolean> {
    submitting.value = true
    try {
      if (editingId === null) {
        const created = await postsService.create(payload)
        const uniqueId = generateUniqueLocalId(created.id)
        const newPost: Post = {
          id: uniqueId,
          userId: payload.userId,
          title: payload.title,
          body: payload.body,
        }
        posts.value = [newPost, ...posts.value]
        currentPage.value = 1
        showToast(`Post #${newPost.id} creado correctamente.`, 'success')
      } else {
        let updatedPost: Post = { id: editingId, ...payload }

        try {
          const response = await postsService.update(editingId, payload)
          updatedPost = {
            id: editingId,
            userId: response.userId ?? payload.userId,
            title: response.title ?? payload.title,
            body: response.body ?? payload.body,
          }
        } catch (err) {
          // JSONPlaceholder devuelve 500 al hacer PUT sobre recursos creados localmente (id > 100)
          if (editingId <= 100) {
            throw err
          }
        }

        posts.value = posts.value.map((post) => (post.id === editingId ? updatedPost : post))
        showToast(`Post #${editingId} actualizado correctamente.`, 'success')
      }
      return true
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Ocurrió un error al guardar el post.'
      showToast(message, 'error')
      return false
    } finally {
      submitting.value = false
    }
  }

  async function deletePost(id: number): Promise<boolean> {
    deletingId.value = id
    try {
      await postsService.remove(id)
      posts.value = posts.value.filter((post) => post.id !== id)
      showToast(`Post #${id} eliminado correctamente.`, 'info')
      return true
    } catch (err) {
      const message = err instanceof Error ? err.message : 'No se pudo eliminar el post.'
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
    posts,
    loading,
    submitting,
    deletingId,
    errorMessage,
    searchQuery,
    selectedUserId,
    currentPage,
    availableUserIds,
    filteredPosts,
    totalPages,
    paginatedPosts,
    toast,
    dismissToast,
    clearFilters,
    fetchPosts,
    savePost,
    deletePost,
  }
}
