<script setup lang="ts">
import type { Photo } from '@/services/photosService';
import PhotoCard from './PhotoCard.vue';

defineProps<{ photos: Photo[] }>();

const emit = defineEmits<{
  edit: [photo: Photo];
  delete: [id: number];
}>();
</script>

<template>
  <p v-if="photos.length === 0">No hay fotos para mostrar.</p>

  <div v-else class="photo-grid">
    <PhotoCard
      v-for="photo in photos"
      :key="photo.id"
      :photo="photo"
      @edit="emit('edit', $event)"
      @delete="emit('delete', $event)"
    />
  </div>
</template>

<style scoped>
.photo-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(18rem, 1fr));
  gap: 1.25rem;
}
</style>