<script setup lang="ts">
defineProps<{
  searchQuery: string
  selectedUserId: string
  availableUserIds: number[]
  totalResults: number
}>()

const emit = defineEmits<{
  'update:searchQuery': [value: string]
  'update:selectedUserId': [value: string]
  create: []
}>()

function onSearchInput(event: Event) {
  emit('update:searchQuery', (event.target as HTMLInputElement).value)
}

function onUserChange(event: Event) {
  emit('update:selectedUserId', (event.target as HTMLSelectElement).value)
}
</script>

<template>
  <div
    class="mb-6 flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:flex-row sm:flex-wrap sm:items-center"
  >
    <div class="min-w-0 flex-1">
      <label for="album-search" class="sr-only"> Buscar álbum </label>

      <input
        id="album-search"
        :value="searchQuery"
        type="search"
        class="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder-slate-400 transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
        placeholder="Buscar por título, ID o usuario..."
        @input="onSearchInput"
      />
    </div>

    <div class="flex items-center gap-2">
      <label for="album-user-filter" class="text-sm font-medium text-slate-600"> Usuario: </label>

      <select
        id="album-user-filter"
        :value="selectedUserId"
        class="min-w-36 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
        @change="onUserChange"
      >
        <option value="">Todos</option>

        <option v-for="uid in availableUserIds" :key="uid" :value="String(uid)">
          Usuario #{{ uid }}
        </option>
      </select>
    </div>

    <div class="flex items-center justify-between gap-3 sm:ml-auto sm:justify-end">
      <span
        class="inline-flex items-center rounded-full border border-slate-200 bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600"
      >
        {{ totalResults }}
        {{ totalResults === 1 ? 'álbum' : 'álbumes' }}
      </span>

      <button
        type="button"
        class="inline-flex cursor-pointer items-center justify-center rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700"
        @click="emit('create')"
      >
        + Nuevo Álbum
      </button>
    </div>
  </div>
</template>
