<script setup lang="ts">
import type { User } from '@/services/usersService'

defineProps<{
  user: User
  deleting?: boolean
}>()

const emit = defineEmits<{
  edit: [user: User]
  delete: [user: User]
}>()
</script>

<template>
  <article
    class="group flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md"
  >
    <div class="mb-3 flex flex-wrap items-center gap-1.5">
      <span
        class="inline-flex items-center rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700"
      >
        #{{ user.id }}
      </span>
      <span
        class="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600"
      >
        @{{ user.username }}
      </span>
      <span
        v-if="user.id > 10"
        class="inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700"
      >
        Local
      </span>
    </div>

    <h2 class="mb-1 text-base leading-snug font-semibold text-slate-900">
      {{ user.name }}
    </h2>
    <p class="mb-3 text-xs font-medium text-indigo-600 break-all">
      {{ user.email }}
    </p>

    <dl class="mb-4 flex-1 space-y-1.5 text-sm text-slate-600">
      <div class="flex items-start justify-between gap-2">
        <dt class="shrink-0 font-medium text-slate-500">Teléfono:</dt>
        <dd class="text-right break-all">{{ user.phone }}</dd>
      </div>
      <div v-if="user.website" class="flex items-start justify-between gap-2">
        <dt class="shrink-0 font-medium text-slate-500">Web:</dt>
        <dd class="text-right break-all">{{ user.website }}</dd>
      </div>
      <div class="flex items-start justify-between gap-2">
        <dt class="shrink-0 font-medium text-slate-500">Ciudad:</dt>
        <dd class="text-right">
          {{ user.address.city }}
          <span v-if="user.address.street" class="block text-xs text-slate-400">
            {{ user.address.street }}{{ user.address.suite ? `, ${user.address.suite}` : '' }}
          </span>
        </dd>
      </div>
      <div class="flex items-start justify-between gap-2">
        <dt class="shrink-0 font-medium text-slate-500">Empresa:</dt>
        <dd class="text-right">
          <span class="font-medium text-slate-700">{{ user.company.name }}</span>
          <span v-if="user.company.catchPhrase" class="block text-xs italic text-slate-400">
            "{{ user.company.catchPhrase }}"
          </span>
        </dd>
      </div>
    </dl>

    <footer class="flex items-center justify-end gap-2 border-t border-slate-100 pt-3">
      <button
        type="button"
        class="inline-flex cursor-pointer items-center justify-center rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 focus:ring-2 focus:ring-indigo-500 focus:ring-offset-1 focus:outline-none"
        @click="emit('edit', user)"
      >
        Editar
      </button>
      <button
        type="button"
        class="inline-flex cursor-pointer items-center justify-center rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-rose-700 focus:ring-2 focus:ring-rose-500 focus:ring-offset-1 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
        :disabled="deleting"
        @click="emit('delete', user)"
      >
        {{ deleting ? 'Eliminando...' : 'Eliminar' }}
      </button>
    </footer>
  </article>
</template>
