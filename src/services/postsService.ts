const BASE_URL = 'https://jsonplaceholder.typicode.com/posts'

export interface Post {
  id: number
  userId: number
  title: string
  body: string
}

export type PostPayload = Omit<Post, 'id'>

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

export const postsService = {
  async getAll(): Promise<Post[]> {
    const response = await fetch(BASE_URL)
    return handleResponse<Post[]>(response)
  },

  async getById(id: number): Promise<Post> {
    const response = await fetch(`${BASE_URL}/${id}`)
    return handleResponse<Post>(response)
  },

  async create(payload: PostPayload): Promise<Post> {
    const response = await fetch(BASE_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json; charset=UTF-8',
      },
      body: JSON.stringify(payload),
    })
    return handleResponse<Post>(response)
  },

  async update(id: number, payload: PostPayload): Promise<Post> {
    const response = await fetch(`${BASE_URL}/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json; charset=UTF-8',
      },
      body: JSON.stringify({ id, ...payload }),
    })
    return handleResponse<Post>(response)
  },

  async remove(id: number): Promise<void> {
    const response = await fetch(`${BASE_URL}/${id}`, {
      method: 'DELETE',
    })
    if (!response.ok) {
      throw new HttpError(`Error HTTP ${response.status}: ${response.statusText}`, response.status)
    }
  },
}
