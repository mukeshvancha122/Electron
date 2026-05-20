import { apiClient, getErrorMessage } from './client'

export interface Client {
  id: string
  client_id: string
  name: string
  image?: string | null
  tags?: string[] | null
  description?: string | null
  bio?: string | null
  industry?: string | null
  status: string
  total_pitches: number
  tone_style?: string[] | null
  availability?: string | null
  achievements?: string[] | null
  press_mentions?: string[] | null
  email?: string | null
  location?: string | null
  social_media?: Record<string, string> | null
  created_at?: string
  updated_at?: string
}

export interface ClientCreatePayload {
  name: string
  description?: string
  bio?: string
  industry?: string
  status?: string
  email?: string
  location?: string
  tags?: string[]
  tone_style?: string[]
  social_media?: Record<string, string>
}

export interface ClientUpdatePayload extends Partial<ClientCreatePayload> {}

export interface ClientsListResponse {
  clients: Client[]
  pagination: { page: number; limit: number; total: number; totalPages: number }
}

/** Map API client to UI shape (camelCase + defaults) for components that expect it */
export function toDisplayClient(c: Client): ClientDisplay {
  return {
    ...c,
    clientId: c.client_id,
    totalPitches: c.total_pitches ?? 0,
    toneStyle: c.tone_style ?? [],
    pressMentions: c.press_mentions ?? [],
    image: c.image ?? 'https://via.placeholder.com/80',
    availability: c.availability ?? 'Available',
    tags: c.tags ?? [],
    achievements: c.achievements ?? [],
  }
}

export interface ClientDisplay extends Omit<Client, 'client_id' | 'total_pitches' | 'tone_style' | 'press_mentions'> {
  clientId: string
  totalPitches: number
  toneStyle: string[]
  pressMentions: string[]
  availability: string
}

export const clientsApi = {
  list: async (params?: { page?: number; limit?: number; search?: string; status?: string; industry?: string }): Promise<ClientsListResponse> => {
    const { data } = await apiClient.get<ClientsListResponse>('/clients', { params })
    return data
  },

  getById: async (id: string): Promise<Client> => {
    const { data } = await apiClient.get<Client>(`/clients/${id}`)
    return data
  },

  create: async (payload: ClientCreatePayload): Promise<Client> => {
    const { data } = await apiClient.post<Client>('/clients', payload)
    return data
  },

  update: async (id: string, payload: ClientUpdatePayload): Promise<Client> => {
    const { data } = await apiClient.put<Client>(`/clients/${id}`, payload)
    return data
  },

  delete: async (id: string): Promise<void> => {
    await apiClient.delete(`/clients/${id}`)
  },
}

export { getErrorMessage }
