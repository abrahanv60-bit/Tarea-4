import { ref } from 'vue';
import { photosService, type Photo, type PhotoInput } from '@/services/photosService';

export function usePhotos() {
  const items = ref<Photo[]>([]);
  const loading = ref(false);
  const error = ref<string | null>(null);

  async function fetchPhotos(limit = 30) {
    loading.value = true;
    error.value = null;
    try {
      items.value = await photosService.getAll(limit);
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Error inesperado al cargar fotos';
    } finally {
      loading.value = false;
    }
  }

  async function addPhoto(payload: PhotoInput) {
    error.value = null;
    try {
      const created = await photosService.create(payload);
      const hasCollision = items.value.some((p) => p.id === created.id);
      const localPhoto: Photo = {
        ...payload,
        ...created,
        id: hasCollision ? Date.now() : created.id,
      };
      items.value = [localPhoto, ...items.value];
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Error al crear la foto';
      throw err;
    }
  }

  async function updatePhoto(id: number, payload: PhotoInput) {
    error.value = null;
    try {
      // JSONPlaceholder no conoce IDs sintéticos creados en sesión
      if (id <= 5000) {
        await photosService.update(id, payload);
      }
      items.value = items.value.map((p) => (p.id === id ? { id, ...payload } : p));
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Error al actualizar la foto';
      throw err;
    }
  }

  async function deletePhoto(id: number) {
    error.value = null;
    try {
      if (id <= 5000) {
        await photosService.remove(id);
      }
      items.value = items.value.filter((p) => p.id !== id);
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Error al eliminar la foto';
      throw err;
    }
  }

  return {
    items,
    loading,
    error,
    fetchPhotos,
    addPhoto,
    updatePhoto,
    deletePhoto,
  };
}