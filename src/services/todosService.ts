const BASE_URL = 'https://jsonplaceholder.typicode.com/todos'

export interface Todo {
  id: number
  userId: number
  title: string
  completed: boolean
}

export type TodoPayload = Omit<Todo, 'id'>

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

export const todosService = {
  async getAll(): Promise<Todo[]> {
    const response = await fetch(BASE_URL)
    return handleResponse<Todo[]>(response)
  },

  async getById(id: number): Promise<Todo> {
    const response = await fetch(`${BASE_URL}/${id}`)
    return handleResponse<Todo>(response)
  },

  async create(payload: TodoPayload): Promise<Todo> {
    const response = await fetch(BASE_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json; charset=UTF-8',
      },
      body: JSON.stringify(payload),
    })
    return handleResponse<Todo>(response)
  },

  async update(id: number, payload: TodoPayload): Promise<Todo> {
    const response = await fetch(`${BASE_URL}/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json; charset=UTF-8',
      },
      body: JSON.stringify({ id, ...payload }),
    })
    return handleResponse<Todo>(response)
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
