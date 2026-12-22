export interface Photo {
  albumId: number;
  id: number;
  title: string;
  url: string;
  thumbnailUrl: string;
}

export type PhotoInput = Omit<Photo, 'id'>;

const BASE_URL = 'https://jsonplaceholder.typicode.com/photos';

export const photosService = {
  async getAll(limit = 30): Promise<Photo[]> {
    const res = await fetch(`${BASE_URL}?_limit=${limit}`);
    if (!res.ok) throw new Error(`Error al obtener fotos (${res.status})`);
    return res.json();
  },

  async create(payload: PhotoInput): Promise<Photo> {
    const res = await fetch(BASE_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error(`Error al crear foto (${res.status})`);
    return res.json();
  },

  async update(id: number, payload: PhotoInput): Promise<Photo> {
    const res = await fetch(`${BASE_URL}/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error(`Error al actualizar foto (${res.status})`);
    return res.json();
  },

  async remove(id: number): Promise<void> {
    const res = await fetch(`${BASE_URL}/${id}`, { method: 'DELETE' });
    if (!res.ok) throw new Error(`Error al eliminar foto (${res.status})`);
  },
};