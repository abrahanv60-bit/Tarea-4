<script setup lang="ts">
import { ref } from 'vue';
import type { Photo } from '@/services/photosService';

defineProps<{ photo: Photo }>();

const emit = defineEmits<{
  edit: [photo: Photo];
  delete: [id: number];
}>();

const imgBroken = ref(false);
</script>

<template>
  <article class="photo-card">
    <img
      v-if="!imgBroken"
      :src="photo.thumbnailUrl"
      :alt="photo.title"
      loading="lazy"
      @error="imgBroken = true"
    />
    <div v-else class="fallback">Sin vista previa</div>

    <div class="meta">
      <small>Álbum #{{ photo.albumId }} · ID {{ photo.id }}</small>
      <h3>{{ photo.title }}</h3>
      <div class="actions">
        <button type="button" @click="emit('edit', photo)">Editar</button>
        <button type="button" @click="emit('delete', photo.id)">Eliminar</button>
      </div>
    </div>
  </article>
</template>

<style scoped>
.photo-card {
  border: 1px solid #e2e8f0;
  border-radius: 1rem;
  background: #ffffff;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04);
  transition: border-color 0.15s ease, box-shadow 0.15s ease;
}

.photo-card:hover {
  border-color: #cbd5e1;
  box-shadow: 0 6px 16px rgba(15, 23, 42, 0.06);
}

img,
.fallback {
  width: 100%;
  height: 11rem;
  object-fit: cover;
  background: #f1f5f9;
  color: #64748b;
  font-size: 0.8125rem;
  display: grid;
  place-items: center;
  border-bottom: 1px solid #f1f5f9;
}

.meta {
  padding: 1rem 1.15rem 1.15rem;
  display: flex;
  flex-direction: column;
  gap: 0.65rem;
  flex: 1;
}

small {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  width: fit-content;
  padding: 0.2rem 0.6rem;
  border-radius: 9999px;
  background: #eef2ff;
  color: #4f46e5;
  font-size: 0.75rem;
  font-weight: 600;
}

h3 {
  margin: 0;
  font-size: 1rem;
  font-weight: 700;
  color: #0f172a;
  line-height: 1.4;
  text-transform: capitalize;
}

.actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.5rem;
  margin-top: auto;
  padding-top: 0.75rem;
  border-top: 1px solid #f1f5f9;
}

button {
  padding: 0.4rem 0.85rem;
  border-radius: 0.5rem;
  font-size: 0.8125rem;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.15s ease, border-color 0.15s ease;
}

button:first-child {
  border: 1px solid #cbd5e1;
  background: #ffffff;
  color: #334155;
}

button:first-child:hover {
  background: #f8fafc;
  border-color: #94a3b8;
}

button:last-child {
  border: 1px solid #e11d48;
  background: #e11d48;
  color: #ffffff;
}

button:last-child:hover {
  background: #be123c;
  border-color: #be123c;
}
</style>