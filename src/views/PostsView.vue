<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { usePosts } from '@/composables/usePosts'
import type { Post, PostPayload } from '@/services/postsService'
import PostCard from '@/components/posts/PostCard.vue'
import PostDeleteModal from '@/components/posts/PostDeleteModal.vue'
import PostFilters from '@/components/posts/PostFilters.vue'
import PostFormModal from '@/components/posts/PostFormModal.vue'
import PostPagination from '@/components/posts/PostPagination.vue'
import PostToast from '@/components/posts/PostToast.vue'

const {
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
} = usePosts()

const isFormOpen = ref(false)
const editingPost = ref<Post | null>(null)
const postToDelete = ref<Post | null>(null)

function openCreate() {
  editingPost.value = null
  isFormOpen.value = true
}

function openEdit(post: Post) {
  editingPost.value = post
  isFormOpen.value = true
}

function closeForm() {
  isFormOpen.value = false
  editingPost.value = null
}

async function handleSave(payload: PostPayload) {
  const ok = await savePost(payload, editingPost.value?.id ?? null)
  if (ok) closeForm()
}

async function handleConfirmDelete(post: Post) {
  const ok = await deletePost(post.id)
  if (ok) postToDelete.value = null
}

onMounted(fetchPosts)
</script>

<template>
  <section class="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
    <header class="mb-6">
      <p class="mb-1 text-xs font-semibold tracking-wider text-indigo-600 uppercase">
        Módulo CRUD · JSONPlaceholder
      </p>
      <h1 class="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">Gestión de Posts</h1>
      <p class="mt-1.5 text-sm text-slate-600 sm:text-base">
        Consulta, crea, edita y elimina publicaciones conectadas a
        <code
          class="rounded-md bg-indigo-50 px-1.5 py-0.5 font-mono text-xs font-medium text-indigo-700"
        >
          /posts
        </code>
        .
      </p>
    </header>

    <PostFilters
      v-model:search-query="searchQuery"
      v-model:selected-user-id="selectedUserId"
      :available-user-ids="availableUserIds"
      :total-results="filteredPosts.length"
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
      <p class="text-sm font-medium">Cargando publicaciones...</p>
    </div>

    <div
      v-else-if="errorMessage"
      class="flex flex-col items-center justify-center gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-6 py-12 text-center text-rose-800"
      role="alert"
    >
      <p class="text-base font-semibold">Error al cargar los posts</p>
      <p class="text-sm text-rose-700">{{ errorMessage }}</p>
      <button
        type="button"
        class="mt-2 inline-flex cursor-pointer items-center justify-center rounded-lg border border-rose-300 bg-white px-4 py-2 text-sm font-semibold text-rose-700 shadow-xs transition hover:bg-rose-50 focus:ring-2 focus:ring-rose-500 focus:ring-offset-2 focus:outline-none"
        @click="fetchPosts"
      >
        Reintentar
      </button>
    </div>

    <div
      v-else-if="filteredPosts.length === 0"
      class="flex flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center text-slate-600"
    >
      <p class="text-base font-semibold text-slate-900">No se encontraron publicaciones</p>
      <p class="text-sm text-slate-500">Prueba ajustando la búsqueda o crea un nuevo post.</p>
      <button
        v-if="searchQuery || selectedUserId"
        type="button"
        class="mt-2 inline-flex cursor-pointer items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-xs transition hover:bg-slate-50 focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:outline-none"
        @click="clearFilters"
      >
        Limpiar filtros
      </button>
    </div>

    <template v-else>
      <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <PostCard
          v-for="post in paginatedPosts"
          :key="post.id"
          :post="post"
          :deleting="deletingId === post.id"
          @edit="openEdit"
          @delete="postToDelete = $event"
        />
      </div>

      <PostPagination v-model:current-page="currentPage" :total-pages="totalPages" />
    </template>

    <PostFormModal
      :open="isFormOpen"
      :post="editingPost"
      :submitting="submitting"
      @close="closeForm"
      @submit="handleSave"
    />

    <PostDeleteModal
      :post="postToDelete"
      :deleting="deletingId !== null"
      @cancel="postToDelete = null"
      @confirm="handleConfirmDelete"
    />

    <PostToast :toast="toast" @dismiss="dismissToast" />
  </section>
</template>
