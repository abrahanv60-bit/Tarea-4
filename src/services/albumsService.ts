const BASE_URL = 'https://jsonplaceholder.typicode.com/albums'

export interface Album {
  id: number
  userId: number
  title: string
}

export type AlbumPayload = Omit<Album, 'id'>

export class HttpError extends Error {
  status: number

  constructor(message: string, status: number) {
    super(message)
    this.name = 'HttpError'
    this.status = status
  }
}

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    throw new HttpError(`Error HTTP ${response.status}: ${response.statusText}`, response.status)
  }
  return (await response.json()) as T
}

export const albumsService = {
  async getAll(): Promise<Album[]> {
    const response = await fetch(BASE_URL)
    return handleResponse<Album[]>(response)
  },

  async getById(id: number): Promise<Album> {
    const response = await fetch(`${BASE_URL}/${id}`)
    return handleResponse<Album>(response)
  },

  async create(payload: AlbumPayload): Promise<Album> {
    const response = await fetch(BASE_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=UTF-8' },
      body: JSON.stringify(payload),
    })
    return handleResponse<Album>(response)
  },

  async update(id: number, payload: AlbumPayload): Promise<Album> {
    const response = await fetch(`${BASE_URL}/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json; charset=UTF-8' },
      body: JSON.stringify({ id, ...payload }),
    })
    return handleResponse<Album>(response)
  },

  async remove(id: number): Promise<void> {
    const response = await fetch(`${BASE_URL}/${id}`, { method: 'DELETE' })
    if (!response.ok) {
      throw new HttpError(`Error HTTP ${response.status}: ${response.statusText}`, response.status)
    }
  },
}