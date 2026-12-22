
import { computed, onUnmounted, reactive, ref, watch } from 'vue'
import { commentsService, type Comment, type CommentPayload } from '@/services/commentsService'

export interface ToastState {
  visible: boolean
  message: string
  type: 'success' | 'error' | 'info'
}

const PAGE_SIZE = 10

export function useComments() {
  const comments = ref<Comment[]>([])
  const loading = ref(false)
  const submitting = ref(false)
  const deletingId = ref<number | null>(null)
  const errorMessage = ref<string | null>(null)

  const searchQuery = ref('')
  const selectedPostId = ref('')
  const currentPage = ref(1)

  const toast = reactive<ToastState>({
    visible: false,
    message: '',
    type: 'success',
  })

  let toastTimer: ReturnType<typeof setTimeout> | null = null

  function showToast(message: string, type: ToastState['type'] = 'success') {
    if (toastTimer) clearTimeout(toastTimer)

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

  const availablePostIds = computed(() => {
    const ids = new Set<number>(comments.value.map((comment) => comment.postId))
    return Array.from(ids).sort((a, b) => a - b)
  })

  const filteredComments = computed(() => {
    const query = searchQuery.value.trim().toLowerCase()
    const postFilter = selectedPostId.value ? Number(selectedPostId.value) : null

    return comments.value.filter((comment) => {
      const matchesPost = postFilter === null || comment.postId === postFilter
      if (!matchesPost) return false

      if (!query) return true

      return (
        comment.name.toLowerCase().includes(query) ||
        comment.email.toLowerCase().includes(query) ||
        comment.body.toLowerCase().includes(query) ||
        String(comment.postId) === query ||
        String(comment.id) === query
      )
    })
  })

  const totalPages = computed(() =>
    Math.max(1, Math.ceil(filteredComments.value.length / PAGE_SIZE)),
  )

  const paginatedComments = computed(() => {
    const start = (currentPage.value - 1) * PAGE_SIZE
    return filteredComments.value.slice(start, start + PAGE_SIZE)
  })

  watch([searchQuery, selectedPostId], () => {
    currentPage.value = 1
  })

  watch(totalPages, (newTotal) => {
    if (currentPage.value > newTotal) {
      currentPage.value = newTotal
    }
  })

  function clearFilters() {
    searchQuery.value = ''
    selectedPostId.value = ''
  }

  function generateUniqueLocalId(suggestedId: number): number {
    const exists = comments.value.some((comment) => comment.id === suggestedId)
    if (!exists) return suggestedId

    const maxId = comments.value.reduce(
      (max, comment) => (comment.id > max ? comment.id : max),
      500,
    )
    return maxId + 1
  }

  async function fetchComments() {
    loading.value = true
    errorMessage.value = null

    try {
      comments.value = await commentsService.getAll()
    } catch (err) {
      errorMessage.value =
        err instanceof Error ? err.message : 'No se pudieron cargar los comentarios.'
    } finally {
      loading.value = false
    }
  }

  async function saveComment(payload: CommentPayload, editingId: number | null): Promise<boolean> {
    submitting.value = true

    try {
      if (editingId === null) {
        const created = await commentsService.create(payload)
        const newComment: Comment = {
          id: generateUniqueLocalId(created.id),
          ...payload,
        }

        comments.value = [newComment, ...comments.value]
        currentPage.value = 1
        showToast(`Comentario #${newComment.id} creado correctamente.`, 'success')
      } else {
        let updatedComment: Comment = { id: editingId, ...payload }

        try {
          const response = await commentsService.update(editingId, payload)
          updatedComment = {
            id: editingId,
            postId: response.postId ?? payload.postId,
            name: response.name ?? payload.name,
            email: response.email ?? payload.email,
            body: response.body ?? payload.body,
          }
        } catch (err) {
          if (editingId <= 500) throw err
        }

        comments.value = comments.value.map((comment) =>
          comment.id === editingId ? updatedComment : comment,
        )

        showToast(`Comentario #${editingId} actualizado correctamente.`, 'success')
      }

      return true
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Ocurrió un error al guardar el comentario.'
      showToast(message, 'error')
      return false
    } finally {
      submitting.value = false
    }
  }

  async function deleteComment(id: number): Promise<boolean> {
    deletingId.value = id

    try {
      await commentsService.remove(id)
      comments.value = comments.value.filter((comment) => comment.id !== id)
      showToast(`Comentario #${id} eliminado correctamente.`, 'info')
      return true
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'No se pudo eliminar el comentario.'
      showToast(message, 'error')
      return false
    } finally {
      deletingId.value = null
    }
  }

  onUnmounted(() => {
    if (toastTimer) clearTimeout(toastTimer)
  })

  return {
    comments,
    loading,
    submitting,
    deletingId,
    errorMessage,
    searchQuery,
    selectedPostId,
    currentPage,
    availablePostIds,
    filteredComments,
    totalPages,
    paginatedComments,
    toast,
    dismissToast,
    clearFilters,
    fetchComments,
    saveComment,
    deleteComment,
  }
}
