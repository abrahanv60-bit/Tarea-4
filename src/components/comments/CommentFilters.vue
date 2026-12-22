
<script setup lang="ts">
defineProps<{
  searchQuery: string
  selectedPostId: string
  availablePostIds: number[]
  totalResults: number
}>()

const emit = defineEmits<{
  'update:searchQuery': [value: string]
  'update:selectedPostId': [value: string]
  create: []
}>()
</script>

<template>
  <div class="mb-6 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
    <div class="flex flex-col gap-4 md:flex-row md:items-end">
      <div class="flex-1">
        <label class="mb-2 block text-sm font-medium text-slate-700">
          Buscar comentarios
        </label>
        <input
          :value="searchQuery"
          type="text"
          placeholder="Buscar por nombre, correo o contenido..."
          class="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
          @input="emit('update:searchQuery', ($event.target as HTMLInputElement).value)"
        />
      </div>

      <div class="w-full md:w-48">
        <label class="mb-2 block text-sm font-medium text-slate-700">
          Filtrar por publicación
        </label>
        <select
          :value="selectedPostId"
          class="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500"
          @change="emit('update:selectedPostId', ($event.target as HTMLSelectElement).value)"
        >
          <option value="">Todas las publicaciones</option>
          <option
            v-for="id in availablePostIds"
            :key="id"
            :value="String(id)"
          >
            Publicación #{{ id }}
          </option>
        </select>
      </div>

      <button
        type="button"
        class="rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
        @click="emit('create')"
      >
        + Nuevo comentario
      </button>
    </div>

    <p class="mt-3 text-xs text-slate-500">
      {{ totalResults }} comentario(s) encontrado(s)
    </p>
  </div>
</template>
