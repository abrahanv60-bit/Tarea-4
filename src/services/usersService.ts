const BASE_URL = 'https://jsonplaceholder.typicode.com/users'

export interface UserGeo {
  lat: string
  lng: string
}

export interface UserAddress {
  street: string
  suite: string
  city: string
  zipcode: string
  geo: UserGeo
}

export interface UserCompany {
  name: string
  catchPhrase: string
  bs: string
}

export interface User {
  id: number
  name: string
  username: string
  email: string
  address: UserAddress
  phone: string
  website: string
  company: UserCompany
}

export type UserPayload = Omit<User, 'id'>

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

export const usersService = {
  async getAll(): Promise<User[]> {
    const response = await fetch(BASE_URL)
    return handleResponse<User[]>(response)
  },

  async getById(id: number): Promise<User> {
    const response = await fetch(`${BASE_URL}/${id}`)
    return handleResponse<User>(response)
  },

  async create(payload: UserPayload): Promise<User> {
    const response = await fetch(BASE_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json; charset=UTF-8',
      },
      body: JSON.stringify(payload),
    })
    return handleResponse<User>(response)
  },

  async update(id: number, payload: UserPayload): Promise<User> {
    const response = await fetch(`${BASE_URL}/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json; charset=UTF-8',
      },
      body: JSON.stringify({ id, ...payload }),
    })
    return handleResponse<User>(response)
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
