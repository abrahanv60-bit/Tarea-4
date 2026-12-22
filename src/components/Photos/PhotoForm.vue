<script setup lang="ts">
import { reactive, watch } from 'vue';
import type { Photo, PhotoInput } from '@/services/photosService';

const props = defineProps<{
  initial: Photo | null;
  submitting?: boolean;
}>();

const emit = defineEmits<{
  save: [payload: PhotoInput];
  cancel: [];
}>();

const form = reactive<PhotoInput>({
  albumId: 1,
  title: '',
  url: 'https://via.placeholder.com/600/92c952',
  thumbnailUrl: 'https://via.placeholder.com/150/92c952',
});

watch(
  () => props.initial,
  (photo) => {
    if (photo) {
      form.albumId = photo.albumId;
      form.title = photo.title;
      form.url = photo.url;
      form.thumbnailUrl = photo.thumbnailUrl;
    } else {
      form.albumId = 1;
      form.title = '';
      form.url = 'https://via.placeholder.com/600/92c952';
      form.thumbnailUrl = 'https://via.placeholder.com/150/92c952';
    }
  },
  { immediate: true }
);

function handleSubmit() {
  if (!form.title.trim()) return;
  emit('save', {
    albumId: Number(form.albumId) || 1,
    title: form.title.trim(),
    url: form.url.trim(),
    thumbnailUrl: form.thumbnailUrl.trim(),
  });
}
</script>

<template>
  <form class="photo-form" @submit.prevent="handleSubmit">
    <h2>{{ initial ? `Editar foto #${initial.id}` : 'Nueva foto' }}</h2>

    <label>
      Álbum ID
      <input v-model.number="form.albumId" type="number" min="1" required />
    </label>

    <label>
      Título
      <input v-model="form.title" type="text" placeholder="Título de la foto" required />
    </label>

    <label>
      URL miniatura
      <input v-model="form.thumbnailUrl" type="url" required />
    </label>

    <label>
      URL completa
      <input v-model="form.url" type="url" required />
    </label>

    <div class="actions">
      <button type="submit" :disabled="submitting">
        {{ initial ? 'Guardar cambios' : 'Crear foto' }}
      </button>
      <button v-if="initial" type="button" @click="emit('cancel')">Cancelar</button>
    </div>
  </form>
</template>

<style scoped>
.photo-form {
  display: grid;
  gap: 0.9rem;
  width: 100%;
  margin-bottom: 0;
  padding: 1.5rem;
  border: 1px solid #e2e8f0;
  border-radius: 1rem;
  background: #ffffff;
  box-shadow: 0 20px 40px rgba(15, 23, 42, 0.18);
}

.photo-form h2 {
  margin: 0 0 0.25rem;
  font-size: 1.125rem;
  font-weight: 700;
  color: #0f172a;
}

label {
  display: grid;
  gap: 0.35rem;
  font-size: 0.875rem;
  font-weight: 500;
  color: #334155;
}

input {
  padding: 0.55rem 0.75rem;
  border: 1px solid #cbd5e1;
  border-radius: 0.625rem;
  background: #ffffff;
  color: #0f172a;
  font-size: 0.875rem;
}

input:focus {
  outline: none;
  border-color: #4f46e5;
  box-shadow: 0 0 0 3px rgba(79, 70, 229, 0.14);
}

.actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.5rem;
  margin-top: 0.35rem;
}

button[type='submit'] {
  padding: 0.55rem 1.1rem;
  border: none;
  border-radius: 0.625rem;
  background: #4f46e5;
  color: #ffffff;
  font-size: 0.875rem;
  font-weight: 600;
  cursor: pointer;
  box-shadow: 0 1px 2px rgba(79, 70, 229, 0.25);
}

button[type='submit']:hover:not(:disabled) {
  background: #4338ca;
}

button[type='submit']:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

button[type='button'] {
  padding: 0.55rem 1rem;
  border: 1px solid #cbd5e1;
  border-radius: 0.625rem;
  background: #ffffff;
  color: #334155;
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
}

button[type='button']:hover {
  background: #f8fafc;
}
</style>