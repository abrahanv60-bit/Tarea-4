<script setup lang="ts">
defineProps<{
  searchQuery: string
  selectedCity: string
  availableCities: string[]
  totalResults: number
}>()

const emit = defineEmits<{
  'update:searchQuery': [value: string]
  'update:selectedCity': [value: string]
  create: []
}>()

function onSearchInput(event: Event) {
  emit('update:searchQuery', (event.target as HTMLInputElement).value)
}

function onCityChange(event: Event) {
  emit('update:selectedCity', (event.target as HTMLSelectElement).value)
}
</script>

<template>
  <div
    class="mb-6 flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:flex-row sm:flex-wrap sm:items-center"
  >
    <div class="min-w-0 flex-1">
      <label for="user-search" class="sr-only">
        Buscar por nombre, usuario, correo, ciudad o empresa
      </label>
      <input
        id="user-search"
        :value="searchQuery"
        type="search"
        class="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder-slate-400 transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
        placeholder="Buscar por nombre, @usuario, email, ciudad o empresa..."
        @input="onSearchInput"
      />
    </div>

    <div class="flex items-center gap-2">
      <label for="city-filter" class="text-sm font-medium text-slate-600">Ciudad:</label>
      <select
        id="city-filter"
        :value="selectedCity"
        class="min-w-36 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
        @change="onCityChange"
      >
        <option value="">Todas</option>
        <option v-for="city in availableCities" :key="city" :value="city">
          {{ city }}
        </option>
      </select>
    </div>

    <div class="flex items-center justify-between gap-3 sm:ml-auto sm:justify-end">
      <span
        class="inline-flex items-center rounded-full border border-slate-200 bg-slate-100 px-3 py-1 text-xs font-semibold whitespace-nowrap text-slate-600"
        aria-live="polite"
      >
        {{ totalResults }} {{ totalResults === 1 ? 'usuario' : 'usuarios' }}
      </span>
      <button
        type="button"
        class="inline-flex cursor-pointer items-center justify-center rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold whitespace-nowrap text-white shadow-xs transition hover:bg-indigo-700 focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:outline-none active:bg-indigo-800"
        @click="emit('create')"
      >
        + Nuevo Usuario
      </button>
    </div>
  </div>
</template>
