
const BASE_URL = 'https://jsonplaceholder.typicode.com/comments'

export interface Comment {
  postId: number
  id: number
  name: string
  email: string
  body: string
}

export type CommentPayload = Omit<Comment, 'id'>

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

export const commentsService = {
  async getAll(): Promise<Comment[]> {
    const response = await fetch(BASE_URL)
    return handleResponse<Comment[]>(response)
  },

  async getById(id: number): Promise<Comment> {
    const response = await fetch(`${BASE_URL}/${id}`)
    return handleResponse<Comment>(response)
  },

  async create(payload: CommentPayload): Promise<Comment> {
    const response = await fetch(BASE_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json; charset=UTF-8',
      },
      body: JSON.stringify(payload),
    })
    return handleResponse<Comment>(response)
  },

  async update(id: number, payload: CommentPayload): Promise<Comment> {
    const response = await fetch(`${BASE_URL}/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json; charset=UTF-8',
      },
      body: JSON.stringify({ id, ...payload }),
    })
    return handleResponse<Comment>(response)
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
