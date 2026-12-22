<script setup lang="ts">
import { ref, computed } from 'vue'

import PostsView from '@/views/PostsView.vue'
import AlbumsView from '@/views/AlbumsView.vue'
import CommentsView from '@/views/CommentsView.vue'
import PhotosView from '@/views/PhotosView.vue'
import TodosView from '@/views/TodosView.vue'
import UsersView from '@/views/UsersView.vue'

const modules = [
  { name: 'Posts', label: 'Publicaciones' },
  { name: 'Albums', label: 'Álbumes' },
  { name: 'Comments', label: 'Comentarios' },
  { name: 'Photos', label: 'Fotos' },
  { name: 'Todos', label: 'Tareas' },
  { name: 'Users', label: 'Usuarios' },
]

const activeModule = ref('Albums')

const activeView = computed(() => {
  switch (activeModule.value) {
    case 'Posts':
      return PostsView
    case 'Albums':
      return AlbumsView
    case 'Comments':
      return CommentsView
    case 'Photos':
      return PhotosView
    case 'Todos':
      return TodosView
    case 'Users':
      return UsersView
    default:
      return AlbumsView
  }
})
</script>

<template>
  <div class="min-h-screen bg-slate-50 text-slate-900">
    <header class="border-b border-slate-200 bg-white">
      <div class="mx-auto max-w-7xl px-6 py-5">
        <h1 class="text-2xl font-bold tracking-tight">
          JSONPlaceholder
        </h1>

        <p class="mt-1 text-sm text-slate-500">
          Administración de recursos
        </p>

        <nav class="mt-5 flex flex-wrap gap-2">
          <button
            v-for="item in modules"
            :key="item.name"
            @click="activeModule = item.name"
            :class="[
              'rounded-lg px-4 py-2 text-sm font-medium transition-colors',
              activeModule === item.name
                ? 'bg-indigo-600 text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            ]"
          >
            {{ item.label }}
          </button>
        </nav>
      </div>
    </header>

    <main>
      <component :is="activeView" />
    </main>
  </div>
</template>