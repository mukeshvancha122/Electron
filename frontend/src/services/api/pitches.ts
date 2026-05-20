import { apiClient, getErrorMessage } from './client'

export interface Pitch {
  id: string
  title: string
  client_id: string
  conversion_status?: string | null
  last_modified?: string | null
  status: string
  tags?: string[] | null
  version: number
  created_date?: string | null
  client_name?: string | null
  description?: string | null
  content?: string | null
  metrics?: Record<string, number> | null
  target_audience?: string | null
  channels?: string[] | null
}

export interface PitchCreatePayload {
  title: string
  client_id: string
  description?: string
  content?: string
  tags?: string[]
  target_audience?: string
  channels?: string[]
}

export interface PitchUpdatePayload {
  title?: string
  description?: string
  content?: string
  status?: string
  tags?: string[]
  target_audience?: string
  channels?: string[]
}

export interface PitchesListResponse {
  pitches: Pitch[]
  pagination: { page: number; limit: number; total: number; totalPages: number }
  filters?: { tags?: string[]; statuses?: string[] }
}

export const pitchesApi = {
  list: async (params?: {
    page?: number
    limit?: number
    search?: string
    status?: string
    tags?: string
    client_id?: string
    sort_by?: string
    sort_order?: string
  }): Promise<PitchesListResponse> => {
    const { data } = await apiClient.get<PitchesListResponse>('/pitches', { params })
    return data
  },

  getById: async (id: string): Promise<Pitch> => {
    const { data } = await apiClient.get<Pitch>(`/pitches/${id}`)
    return data
  },

  create: async (payload: PitchCreatePayload): Promise<Pitch> => {
    const { data } = await apiClient.post<Pitch>('/pitches', payload)
    return data
  },

  update: async (id: string, payload: PitchUpdatePayload): Promise<Pitch> => {
    const { data } = await apiClient.put<Pitch>(`/pitches/${id}`, payload)
    return data
  },

  delete: async (id: string): Promise<void> => {
    await apiClient.delete(`/pitches/${id}`)
  },

  clone: async (id: string, title?: string, client_id?: string): Promise<Pitch> => {
    const params: Record<string, string> = {}
    if (title) params.title = title
    if (client_id) params.client_id = client_id
    const { data } = await apiClient.post<Pitch>(`/pitches/${id}/clone`, {}, { params })
    return data
  },

  compare: async (pitchIds: string[]): Promise<{ pitches: Pitch[]; differences: unknown[] }> => {
    const { data } = await apiClient.post<{ pitches: Pitch[]; differences: unknown[] }>('/pitches/compare', { pitchIds })
    return data
  },
}

export { getErrorMessage }
