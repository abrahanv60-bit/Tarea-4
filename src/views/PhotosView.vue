<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { usePhotos } from '@/composables/usePhotos';
import PhotoForm from '@/components/Photos/PhotoForm.vue';
import PhotoList from '@/components/Photos/PhotoList.vue';
import type { Photo, PhotoInput } from '@/services/photosService';

const { items, loading, error, fetchPhotos, addPhoto, updatePhoto, deletePhoto } = usePhotos();

const editingPhoto = ref<Photo | null>(null);
const showForm = ref(false);
const submitting = ref(false);
const albumFilter = ref<string>('');

onMounted(() => {
  fetchPhotos(30);
});

const filteredPhotos = computed(() => {
  const albumId = Number(albumFilter.value);
  if (!albumFilter.value || Number.isNaN(albumId)) return items.value;
  return items.value.filter((photo) => photo.albumId === albumId);
});

function openCreateForm() {
  editingPhoto.value = null;
  showForm.value = true;
}

function openEditForm(photo: Photo) {
  editingPhoto.value = photo;
  showForm.value = true;
}

function closeForm() {
  showForm.value = false;
  editingPhoto.value = null;
}

async function handleSave(payload: PhotoInput) {
  submitting.value = true;
  try {
    if (editingPhoto.value) {
      await updatePhoto(editingPhoto.value.id, payload);
    } else {
      await addPhoto(payload);
    }
    closeForm();
  } finally {
    submitting.value = false;
  }
}
</script>

<template>
  <section class="photos-view">
    <header class="header">
      <h1>Módulo Photos</h1>

      <div class="header-controls">
        <label>
          Filtrar por álbum:
          <input v-model="albumFilter" type="number" min="1" placeholder="Todos" />
        </label>

        <button type="button" class="btn-primary" @click="openCreateForm">
          + Nueva foto
        </button>
      </div>
    </header>

    <p v-if="error" class="error">{{ error }}</p>

    <Teleport to="body">
      <div v-if="showForm" class="modal-backdrop" @click.self="closeForm">
        <div class="modal-panel" role="dialog" aria-modal="true">
          <PhotoForm
            :initial="editingPhoto"
            :submitting="submitting"
            @save="handleSave"
            @cancel="closeForm"
          />
        </div>
      </div>
    </Teleport>

    <p v-if="loading">Cargando fotos...</p>
    <PhotoList
      v-else
      :photos="filteredPhotos"
      @edit="openEditForm"
      @delete="deletePhoto"
    />
  </section>
</template>

<style scoped>
.photos-view {
  max-width: 80rem;
  margin: 0 auto;
  padding: 2rem 1.5rem 3rem;
}

.header {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
  margin-bottom: 1.5rem;
  padding: 1.25rem 1.5rem;
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 1rem;
  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04);
}

.header h1 {
  margin: 0;
  font-size: 1.75rem;
  font-weight: 700;
  letter-spacing: -0.02em;
  color: #0f172a;
}

.header-controls {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.75rem;
}

.header label {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.875rem;
  font-weight: 500;
  color: #475569;
}

.header input {
  width: 7.5rem;
  padding: 0.5rem 0.75rem;
  border: 1px solid #cbd5e1;
  border-radius: 0.625rem;
  background: #ffffff;
  color: #0f172a;
  font-size: 0.875rem;
}

.header input:focus {
  outline: none;
  border-color: #4f46e5;
  box-shadow: 0 0 0 3px rgba(79, 70, 229, 0.14);
}

.btn-primary {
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

.btn-primary:hover {
  background: #4338ca;
}

.error {
  margin-bottom: 1rem;
  padding: 0.75rem 1rem;
  border: 1px solid #fecdd3;
  border-radius: 0.75rem;
  background: #fff1f2;
  color: #be123c;
  font-size: 0.875rem;
  font-weight: 500;
}

.modal-backdrop {
  position: fixed;
  inset: 0;
  z-index: 50;
  display: grid;
  place-items: center;
  padding: 1rem;
  background: rgba(15, 23, 42, 0.45);
  backdrop-filter: blur(2px);
}

.modal-panel {
  width: 100%;
  max-width: 42rem;
}
</style>