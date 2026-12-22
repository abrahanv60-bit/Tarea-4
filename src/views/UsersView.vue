<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useUsers } from '@/composables/useUsers'
import type { User, UserPayload } from '@/services/usersService'
import UserCard from '@/components/users/UserCard.vue'
import UserDeleteModal from '@/components/users/UserDeleteModal.vue'
import UserFilters from '@/components/users/UserFilters.vue'
import UserFormModal from '@/components/users/UserFormModal.vue'
import UserPagination from '@/components/users/UserPagination.vue'
import UserToast from '@/components/users/UserToast.vue'

const {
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
} = useUsers()

const isFormOpen = ref(false)
const editingUser = ref<User | null>(null)
const userToDelete = ref<User | null>(null)

function openCreate() {
  editingUser.value = null
  isFormOpen.value = true
}

function openEdit(user: User) {
  editingUser.value = user
  isFormOpen.value = true
}

function closeForm() {
  isFormOpen.value = false
  editingUser.value = null
}

async function handleSave(payload: UserPayload) {
  const ok = await saveUser(payload, editingUser.value?.id ?? null)
  if (ok) closeForm()
}

async function handleConfirmDelete(user: User) {
  const ok = await deleteUser(user.id)
  if (ok) userToDelete.value = null
}

onMounted(fetchUsers)
</script>

<template>
  <section class="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
    <header class="mb-6">
      <p class="mb-1 text-xs font-semibold tracking-wider text-indigo-600 uppercase">
        Módulo CRUD · JSONPlaceholder
      </p>
      <h1 class="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
        Gestión de Usuarios
      </h1>
      <p class="mt-1.5 text-sm text-slate-600 sm:text-base">
        Consulta, crea, edita y elimina usuarios conectados a
        <code
          class="rounded-md bg-indigo-50 px-1.5 py-0.5 font-mono text-xs font-medium text-indigo-700"
        >
          /users
        </code>
        .
      </p>
    </header>

    <UserFilters
      v-model:search-query="searchQuery"
      v-model:selected-city="selectedCity"
      :available-cities="availableCities"
      :total-results="filteredUsers.length"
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
      <p class="text-sm font-medium">Cargando usuarios...</p>
    </div>

    <div
      v-else-if="errorMessage"
      class="flex flex-col items-center justify-center gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-6 py-12 text-center text-rose-800"
      role="alert"
    >
      <p class="text-base font-semibold">Error al cargar los usuarios</p>
      <p class="text-sm text-rose-700">{{ errorMessage }}</p>
      <button
        type="button"
        class="mt-2 inline-flex cursor-pointer items-center justify-center rounded-lg border border-rose-300 bg-white px-4 py-2 text-sm font-semibold text-rose-700 shadow-xs transition hover:bg-rose-50 focus:ring-2 focus:ring-rose-500 focus:ring-offset-2 focus:outline-none"
        @click="fetchUsers"
      >
        Reintentar
      </button>
    </div>

    <div
      v-else-if="filteredUsers.length === 0"
      class="flex flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center text-slate-600"
    >
      <p class="text-base font-semibold text-slate-900">No se encontraron usuarios</p>
      <p class="text-sm text-slate-500">Prueba ajustando la búsqueda o crea un nuevo usuario.</p>
      <button
        v-if="searchQuery || selectedCity"
        type="button"
        class="mt-2 inline-flex cursor-pointer items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-xs transition hover:bg-slate-50 focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:outline-none"
        @click="clearFilters"
      >
        Limpiar filtros
      </button>
    </div>

    <template v-else>
      <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <UserCard
          v-for="user in paginatedUsers"
          :key="user.id"
          :user="user"
          :deleting="deletingId === user.id"
          @edit="openEdit"
          @delete="userToDelete = $event"
        />
      </div>

      <UserPagination v-model:current-page="currentPage" :total-pages="totalPages" />
    </template>

    <UserFormModal
      :open="isFormOpen"
      :user="editingUser"
      :submitting="submitting"
      @close="closeForm"
      @submit="handleSave"
    />

    <UserDeleteModal
      :user="userToDelete"
      :deleting="deletingId !== null"
      @cancel="userToDelete = null"
      @confirm="handleConfirmDelete"
    />

    <UserToast :toast="toast" @dismiss="dismissToast" />
  </section>
</template>
