import { computed, onUnmounted, reactive, ref, watch } from 'vue'
import { albumsService, type Album, type AlbumPayload } from '@/services/albumsService'

export interface ToastState {
  visible: boolean
  message: string
  type: 'success' | 'error' | 'info'
}

const PAGE_SIZE = 10

export function useAlbums() {
  const albums = ref<Album[]>([])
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
    if (toastTimer) clearTimeout(toastTimer)

    toast.message = message
    toast.type = type
    toast.visible = true

    toastTimer = setTimeout(() => {
      toast.visible = false
    }, 3500)
  }

  function dismissToast() {
    if (toastTimer) clearTimeout(toastTimer)
    toastTimer = null
    toast.visible = false
  }

  const availableUserIds = computed(() => {
    const ids = new Set<number>(albums.value.map((album) => album.userId))
    return Array.from(ids).sort((a, b) => a - b)
  })

  const filteredAlbums = computed(() => {
    const query = searchQuery.value.trim().toLowerCase()
    const userFilter = selectedUserId.value ? Number(selectedUserId.value) : null

    return albums.value.filter((album) => {
      if (userFilter !== null && album.userId !== userFilter) return false

      if (!query) return true

      return (
        album.title.toLowerCase().includes(query) ||
        String(album.userId) === query ||
        `usuario ${album.userId}`.includes(query) ||
        String(album.id) === query
      )
    })
  })

  const totalPages = computed(() => Math.max(1, Math.ceil(filteredAlbums.value.length / PAGE_SIZE)))

  const paginatedAlbums = computed(() => {
    const start = (currentPage.value - 1) * PAGE_SIZE
    return filteredAlbums.value.slice(start, start + PAGE_SIZE)
  })

  watch([searchQuery, selectedUserId], () => {
    currentPage.value = 1
  })

  watch(totalPages, (total) => {
    if (currentPage.value > total) {
      currentPage.value = total
    }
  })

  function clearFilters() {
    searchQuery.value = ''
    selectedUserId.value = ''
  }

  function generateUniqueLocalId(suggestedId: number): number {
    if (!albums.value.some((album) => album.id === suggestedId)) {
      return suggestedId
    }

    return albums.value.reduce((max, album) => Math.max(max, album.id), 100) + 1
  }

  async function fetchAlbums() {
    loading.value = true
    errorMessage.value = null

    try {
      albums.value = await albumsService.getAll()
    } catch (err) {
      errorMessage.value = err instanceof Error ? err.message : 'No se pudieron cargar los álbumes.'
    } finally {
      loading.value = false
    }
  }

  async function saveAlbum(payload: AlbumPayload, editingId: number | null): Promise<boolean> {
    submitting.value = true

    try {
      if (editingId === null) {
        const created = await albumsService.create(payload)

        const newAlbum: Album = {
          id: generateUniqueLocalId(created.id),
          userId: payload.userId,
          title: payload.title,
        }

        albums.value = [newAlbum, ...albums.value]
        currentPage.value = 1

        showToast(`Álbum #${newAlbum.id} creado correctamente.`, 'success')
      } else {
        let updatedAlbum: Album = {
          id: editingId,
          ...payload,
        }

        try {
          const response = await albumsService.update(editingId, payload)

          updatedAlbum = {
            id: editingId,
            userId: response.userId ?? payload.userId,
            title: response.title ?? payload.title,
          }
        } catch (err) {
          // Los álbumes creados localmente no existen en el servidor.
          if (editingId <= 100) throw err
        }

        albums.value = albums.value.map((album) => (album.id === editingId ? updatedAlbum : album))

        showToast(`Álbum #${editingId} actualizado correctamente.`, 'success')
      }

      return true
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Ocurrió un error al guardar el álbum.',
        'error',
      )

      return false
    } finally {
      submitting.value = false
    }
  }

  async function deleteAlbum(id: number): Promise<boolean> {
    deletingId.value = id

    try {
      await albumsService.remove(id)

      albums.value = albums.value.filter((album) => album.id !== id)

      showToast(`Álbum #${id} eliminado correctamente.`, 'info')

      return true
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'No se pudo eliminar el álbum.', 'error')

      return false
    } finally {
      deletingId.value = null
    }
  }

  onUnmounted(() => {
    if (toastTimer) clearTimeout(toastTimer)
  })

  return {
    albums,
    loading,
    submitting,
    deletingId,
    errorMessage,
    searchQuery,
    selectedUserId,
    currentPage,
    availableUserIds,
    filteredAlbums,
    totalPages,
    paginatedAlbums,
    toast,
    dismissToast,
    clearFilters,
    fetchAlbums,
    saveAlbum,
    deleteAlbum,
  }
}
