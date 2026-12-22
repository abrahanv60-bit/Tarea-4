import { computed, onUnmounted, reactive, ref, watch } from 'vue'
import { usersService, type User, type UserPayload } from '@/services/usersService'

export interface ToastState {
  visible: boolean
  message: string
  type: 'success' | 'error' | 'info'
}

const PAGE_SIZE = 10
const SERVER_USER_COUNT = 10

export function useUsers() {
  const users = ref<User[]>([])
  const loading = ref(false)
  const submitting = ref(false)
  const deletingId = ref<number | null>(null)
  const errorMessage = ref<string | null>(null)

  const searchQuery = ref('')
  const selectedCity = ref('')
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

  const availableCities = computed(() => {
    const cities = new Set<string>(
      users.value.map((user) => user.address.city.trim()).filter((city) => city.length > 0),
    )
    return Array.from(cities).sort((a, b) => a.localeCompare(b))
  })

  const filteredUsers = computed(() => {
    const query = searchQuery.value.trim().toLowerCase()
    const cityFilter = selectedCity.value

    return users.value.filter((user) => {
      if (cityFilter && user.address.city !== cityFilter) return false

      if (!query) return true

      return (
        user.name.toLowerCase().includes(query) ||
        user.username.toLowerCase().includes(query) ||
        user.email.toLowerCase().includes(query) ||
        user.phone.toLowerCase().includes(query) ||
        user.website.toLowerCase().includes(query) ||
        user.address.city.toLowerCase().includes(query) ||
        user.company.name.toLowerCase().includes(query) ||
        String(user.id) === query ||
        `usuario ${user.id}`.includes(query)
      )
    })
  })

  const totalPages = computed(() => Math.max(1, Math.ceil(filteredUsers.value.length / PAGE_SIZE)))

  const paginatedUsers = computed(() => {
    const start = (currentPage.value - 1) * PAGE_SIZE
    return filteredUsers.value.slice(start, start + PAGE_SIZE)
  })

  watch([searchQuery, selectedCity], () => {
    currentPage.value = 1
  })

  watch(totalPages, (newTotal) => {
    if (currentPage.value > newTotal) {
      currentPage.value = newTotal
    }
  })

  function clearFilters() {
    searchQuery.value = ''
    selectedCity.value = ''
  }

  function generateUniqueLocalId(suggestedId: number): number {
    const exists = users.value.some((user) => user.id === suggestedId)
    if (!exists) return suggestedId
    const maxId = users.value.reduce(
      (max, user) => (user.id > max ? user.id : max),
      SERVER_USER_COUNT,
    )
    return maxId + 1
  }

  function buildUserFromPayload(id: number, payload: UserPayload): User {
    return {
      id,
      name: payload.name,
      username: payload.username,
      email: payload.email,
      address: {
        street: payload.address.street,
        suite: payload.address.suite,
        city: payload.address.city,
        zipcode: payload.address.zipcode,
        geo: {
          lat: payload.address.geo.lat,
          lng: payload.address.geo.lng,
        },
      },
      phone: payload.phone,
      website: payload.website,
      company: {
        name: payload.company.name,
        catchPhrase: payload.company.catchPhrase,
        bs: payload.company.bs,
      },
    }
  }

  async function fetchUsers() {
    loading.value = true
    errorMessage.value = null
    try {
      users.value = await usersService.getAll()
    } catch (err) {
      errorMessage.value =
        err instanceof Error
          ? err.message
          : 'No se pudieron cargar los usuarios. Intenta nuevamente.'
    } finally {
      loading.value = false
    }
  }

  async function saveUser(payload: UserPayload, editingId: number | null): Promise<boolean> {
    submitting.value = true
    try {
      if (editingId === null) {
        const created = await usersService.create(payload)
        const uniqueId = generateUniqueLocalId(created.id)
        const newUser = buildUserFromPayload(uniqueId, payload)
        users.value = [newUser, ...users.value]
        currentPage.value = 1
        showToast(`Usuario #${newUser.id} creado correctamente.`, 'success')
      } else {
        let updatedUser = buildUserFromPayload(editingId, payload)

        try {
          const response = await usersService.update(editingId, payload)
          updatedUser = buildUserFromPayload(editingId, {
            name: response.name ?? payload.name,
            username: response.username ?? payload.username,
            email: response.email ?? payload.email,
            address: response.address ?? payload.address,
            phone: response.phone ?? payload.phone,
            website: response.website ?? payload.website,
            company: response.company ?? payload.company,
          })
        } catch (err) {
          // JSONPlaceholder devuelve 500 al hacer PUT sobre recursos creados localmente (id > 10)
          if (editingId <= SERVER_USER_COUNT) {
            throw err
          }
        }

        users.value = users.value.map((user) => (user.id === editingId ? updatedUser : user))
        showToast(`Usuario #${editingId} actualizado correctamente.`, 'success')
      }
      return true
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Ocurrió un error al guardar el usuario.'
      showToast(message, 'error')
      return false
    } finally {
      submitting.value = false
    }
  }

  async function deleteUser(id: number): Promise<boolean> {
    deletingId.value = id
    try {
      try {
        await usersService.remove(id)
      } catch (err) {
        if (id <= SERVER_USER_COUNT) {
          throw err
        }
      }
      users.value = users.value.filter((user) => user.id !== id)
      showToast(`Usuario #${id} eliminado correctamente.`, 'info')
      return true
    } catch (err) {
      const message = err instanceof Error ? err.message : 'No se pudo eliminar el usuario.'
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
    users,
    loading,
    submitting,
    deletingId,
    errorMessage,
    searchQuery,
    selectedCity,
    currentPage,
    availableCities,
    filteredUsers,
    totalPages,
    paginatedUsers,
    toast,
    dismissToast,
    clearFilters,
    fetchUsers,
    saveUser,
    deleteUser,
  }
}
