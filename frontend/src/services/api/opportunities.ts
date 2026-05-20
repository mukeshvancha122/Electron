import { apiClient, getErrorMessage } from './client'

export interface Opportunity {
  id: string
  title: string
  description?: string | null
  client_name?: string | null
  client_id?: string | null
  status: string
  type?: string | null
  source?: string | null
  deadline?: string | null
  priority: string
  match_score?: number | null
  created_at: string
  updated_at: string
  ai_suggestions?: unknown[] | null
}

export interface OpportunitiesListResponse {
  opportunities: Opportunity[]
  pagination: { page: number; limit: number; total: number; totalPages: number }
  status_counts?: Record<string, number>
  type_counts?: Record<string, number>
}

export const opportunitiesApi = {
  list: async (params?: {
    page?: number
    limit?: number
    search?: string
    status?: string
    type?: string
    client_id?: string
  }): Promise<OpportunitiesListResponse> => {
    const { data } = await apiClient.get<OpportunitiesListResponse>('/opportunities', { params })
    return data
  },

  getById: async (id: string): Promise<Opportunity> => {
    const { data } = await apiClient.get<Opportunity>(`/opportunities/${id}`)
    return data
  },

  create: async (payload: {
    title: string
    description?: string
    type?: string
    source?: string
    deadline?: string
    priority?: string
    client_ids?: string[]
  }): Promise<Opportunity> => {
    const { data } = await apiClient.post<Opportunity>('/opportunities', payload)
    return data
  },

  updateStatus: async (id: string, status: string, notes?: string): Promise<Opportunity> => {
    const { data } = await apiClient.put<Opportunity>(`/opportunities/${id}/status`, { status, notes })
    return data
  },

  getSuggestions: async (id: string): Promise<{ suggestions: unknown[] }> => {
    const { data } = await apiClient.get<{ suggestions: unknown[] }>(`/opportunities/${id}/suggestions`)
    return data
  },

  logActivity: async (id: string, action: string, notes?: string): Promise<void> => {
    await apiClient.post(`/opportunities/${id}/activity`, { action, notes })
  },
}

export { getErrorMessage }
