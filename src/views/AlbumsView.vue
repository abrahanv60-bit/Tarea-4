<script setup lang="ts">
import { onMounted, ref } from 'vue'

import { useAlbums } from '@/composables/useAlbums'
import type { Album, AlbumPayload } from '@/services/albumsService'

import AlbumCard from '@/components/posts/albums/AlbumCard.vue'
import AlbumDeleteModal from '@/components/posts/albums/AlbumDeleteModal.vue'
import AlbumFilters from '@/components/posts/albums/AlbumFilters.vue'
import AlbumFormModal from '@/components/posts/albums/AlbumFormModal.vue'
import AlbumPagination from '@/components/posts/albums/AlbumPagination.vue'
import AlbumToast from '@/components/posts/albums/AlbumToast.vue'

const {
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
} = useAlbums()

const isFormOpen = ref(false)
const editingAlbum = ref<Album | null>(null)
const albumToDelete = ref<Album | null>(null)

function openCreate() {
  editingAlbum.value = null
  isFormOpen.value = true
}

function openEdit(album: Album) {
  editingAlbum.value = album
  isFormOpen.value = true
}

function closeForm() {
  isFormOpen.value = false
  editingAlbum.value = null
}

async function handleSave(payload: AlbumPayload) {
  const ok = await saveAlbum(payload, editingAlbum.value?.id ?? null)

  if (ok) {
    closeForm()
  }
}

async function handleConfirmDelete(album: Album) {
  const ok = await deleteAlbum(album.id)

  if (ok) {
    albumToDelete.value = null
  }
}

onMounted(fetchAlbums)
</script>

<template>
  <section class="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
    <header class="mb-6">
      <p class="mb-1 text-xs font-semibold tracking-wider text-indigo-600 uppercase">
        Módulo CRUD · JSONPlaceholder
      </p>

      <h1 class="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
        Gestión de Álbumes
      </h1>

      <p class="mt-1.5 text-sm text-slate-600 sm:text-base">
        Consulta, crea, edita y elimina álbumes conectados a
        <code
          class="rounded-md bg-indigo-50 px-1.5 py-0.5 font-mono text-xs font-medium text-indigo-700"
        >
          /albums </code
        >.
      </p>
    </header>

    <AlbumFilters
      v-model:search-query="searchQuery"
      v-model:selected-user-id="selectedUserId"
      :available-user-ids="availableUserIds"
      :total-results="filteredAlbums.length"
      @create="openCreate"
    />

    <!-- Cargando -->
    <div
      v-if="loading"
      class="flex flex-col items-center justify-center gap-3 rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center text-slate-500 shadow-xs"
    >
      <span
        class="h-8 w-8 animate-spin rounded-full border-3 border-slate-200 border-t-indigo-600"
      ></span>

      <p class="text-sm font-medium">Cargando álbumes...</p>
    </div>

    <!-- Error -->
    <div
      v-else-if="errorMessage"
      class="flex flex-col items-center justify-center gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-6 py-12 text-center text-rose-800"
    >
      <p class="text-base font-semibold">Error al cargar los álbumes</p>

      <p class="text-sm text-rose-700">
        {{ errorMessage }}
      </p>

      <button
        type="button"
        class="mt-2 rounded-lg border border-rose-300 bg-white px-4 py-2 text-sm font-semibold text-rose-700 hover:bg-rose-50"
        @click="fetchAlbums"
      >
        Reintentar
      </button>
    </div>

    <!-- Sin resultados -->
    <div
      v-else-if="filteredAlbums.length === 0"
      class="flex flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center text-slate-600"
    >
      <p class="text-base font-semibold text-slate-900">No se encontraron álbumes</p>

      <p class="text-sm text-slate-500">Prueba ajustando la búsqueda o crea un nuevo álbum.</p>

      <button
        v-if="searchQuery || selectedUserId"
        type="button"
        class="mt-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
        @click="clearFilters"
      >
        Limpiar filtros
      </button>
    </div>

    <!-- Listado -->
    <template v-else>
      <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <AlbumCard
          v-for="album in paginatedAlbums"
          :key="album.id"
          :album="album"
          :deleting="deletingId === album.id"
          @edit="openEdit"
          @delete="albumToDelete = $event"
        />
      </div>

      <AlbumPagination v-model:current-page="currentPage" :total-pages="totalPages" />
    </template>

    <!-- Modales y notificaciones -->
    <AlbumFormModal
      :open="isFormOpen"
      :album="editingAlbum"
      :submitting="submitting"
      @close="closeForm"
      @submit="handleSave"
    />

    <AlbumDeleteModal
      :album="albumToDelete"
      :deleting="deletingId !== null"
      @cancel="albumToDelete = null"
      @confirm="handleConfirmDelete"
    />

    <AlbumToast :toast="toast" @dismiss="dismissToast" />
  </section>
</template>
