
<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useComments } from '@/composables/useComments'
import type { Comment, CommentPayload } from '@/services/commentsService'

import CommentCard from '@/components/comments/CommentCard.vue'
import CommentDeleteModal from '@/components/comments/CommentDeleteModal.vue'
import CommentFilters from '@/components/comments/CommentFilters.vue'
import CommentFormModal from '@/components/comments/CommentFormModal.vue'
import CommentPagination from '@/components/comments/CommentPagination.vue'
import CommentToast from '@/components/comments/CommentToast.vue'

const {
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
} = useComments()

const isFormOpen = ref(false)
const editingComment = ref<Comment | null>(null)
const commentToDelete = ref<Comment | null>(null)

function openCreate() {
  editingComment.value = null
  isFormOpen.value = true
}

function openEdit(comment: Comment) {
  editingComment.value = comment
  isFormOpen.value = true
}

function closeForm() {
  isFormOpen.value = false
  editingComment.value = null
}

async function handleSave(payload: CommentPayload) {
  const ok = await saveComment(payload, editingComment.value?.id ?? null)
  if (ok) closeForm()
}

async function handleConfirmDelete(comment: Comment) {
  const ok = await deleteComment(comment.id)
  if (ok) commentToDelete.value = null
}

onMounted(fetchComments)
</script>

<template>
  <section class="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
    <header class="mb-6">
      <p class="mb-1 text-xs font-semibold tracking-wider text-indigo-600 uppercase">
        Módulo CRUD · JSONPlaceholder
      </p>

      <h1 class="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
        Gestión de Comentarios
      </h1>

      <p class="mt-1.5 text-sm text-slate-600 sm:text-base">
        Consulta, crea, edita y elimina comentarios conectados a
        <code class="rounded-md bg-indigo-50 px-1.5 py-0.5 font-mono text-xs font-medium text-indigo-700">
          /comments
        </code>
        .
      </p>
    </header>

    <CommentFilters
      v-model:search-query="searchQuery"
      v-model:selected-post-id="selectedPostId"
      :available-post-ids="availablePostIds"
      :total-results="filteredComments.length"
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
      <p class="text-sm font-medium">Cargando comentarios...</p>
    </div>

    <div
      v-else-if="errorMessage"
      class="flex flex-col items-center justify-center gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-6 py-12 text-center text-rose-800"
      role="alert"
    >
      <p class="text-base font-semibold">Error al cargar los comentarios</p>
      <p class="text-sm text-rose-700">{{ errorMessage }}</p>

      <button
        type="button"
        class="mt-2 rounded-lg border border-rose-300 bg-white px-4 py-2 text-sm font-semibold text-rose-700"
        @click="fetchComments"
      >
        Reintentar
      </button>
    </div>

    <div
      v-else-if="filteredComments.length === 0"
      class="flex flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center text-slate-600"
    >
      <p class="text-base font-semibold text-slate-900">
        No se encontraron comentarios
      </p>

      <p class="text-sm text-slate-500">
        Prueba ajustando la búsqueda o crea un nuevo comentario.
      </p>

      <button
        type="button"
        class="mt-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700"
        @click="clearFilters"
      >
        Limpiar filtros
      </button>
    </div>

    <template v-else>
      <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <CommentCard
          v-for="comment in paginatedComments"
          :key="comment.id"
          :comment="comment"
          :deleting="deletingId === comment.id"
          @edit="openEdit"
          @delete="commentToDelete = $event"
        />
      </div>

      <CommentPagination
        v-model:current-page="currentPage"
        :total-pages="totalPages"
      />
    </template>

    <CommentFormModal
      :open="isFormOpen"
      :comment="editingComment"
      :submitting="submitting"
      @close="closeForm"
      @submit="handleSave"
    />

    <CommentDeleteModal
      :comment="commentToDelete"
      :deleting="deletingId !== null"
      @cancel="commentToDelete = null"
      @confirm="handleConfirmDelete"
    />

    <CommentToast :toast="toast" @dismiss="dismissToast" />
  </section>
</template>
