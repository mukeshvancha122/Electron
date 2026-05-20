/**
 * Pitch generation: clients list (from clients API), run-model, drafts, media opportunities, ai-chat.
 */
import { apiClient, getErrorMessage } from './client'
import type { Client } from './clients'

export type { Client }

export interface MediaOpportunity {
  id: string
  text: string
  attached_file?: string | null
  source?: string | null
  deadline?: string | null
  created_at: string
}

export interface AIDraft {
  id: string
  client_id: string
  content: string | null
  format: string
  status: string
  created_at: string
  metadata?: Record<string, unknown> | null
}

export interface RunModelRequest {
  mediaText: string
  clientId: string
  tone?: string
  format?: string
}

export interface RunModelResponse {
  success: boolean
  draftId?: string
  message?: string
  status?: string
}

export interface DownloadDraftRequest {
  draftId: string
  format: 'docx' | 'txt'
}

// Re-export clients list for pitch flow (same backend /clients)
export const getClients = async (): Promise<Client[]> => {
  const { data } = await apiClient.get<{ clients: Client[] }>('/clients', {
    params: { limit: 500 },
  })
  return data.clients
}

export const getClientById = async (id: string): Promise<Client | null> => {
  try {
    const { data } = await apiClient.get<Client>(`/clients/${id}`)
    return data
  } catch {
    return null
  }
}

export const runModel = async (request: RunModelRequest): Promise<RunModelResponse> => {
  const { data } = await apiClient.post<RunModelResponse>('/pitch/run-model', {
    media_text: request.mediaText,
    client_id: request.clientId,
    tone: request.tone || 'professional',
    format: request.format || 'text',
  })
  return data
}

export const getDraftById = async (draftId: string): Promise<AIDraft | null> => {
  try {
    const { data } = await apiClient.get<AIDraft>(`/pitch/drafts/${draftId}`)
    return data
  } catch {
    return null
  }
}

export const getDraftByClientId = async (clientId: string): Promise<AIDraft | null> => {
  try {
    const { data } = await apiClient.get<AIDraft>('/pitch/drafts', {
      params: { client_id: clientId },
    })
    return data
  } catch {
    return null
  }
}

export const downloadDraft = async (request: DownloadDraftRequest): Promise<Blob> => {
  const { data } = await apiClient.get<Blob>(`/pitch/drafts/${request.draftId}/download`, {
    params: { format: request.format },
    responseType: 'blob',
  })
  return data
}

export const saveMediaOpportunity = async (
  text: string,
  _file?: File,
  source?: string
): Promise<MediaOpportunity> => {
  const { data } = await apiClient.post<MediaOpportunity>('/pitch/media-opportunities', {
    text,
    source: source || null,
  })
  return data
}

export interface AIChatRequest {
  message: string
  context?: string
  clientId?: string
  conversationId?: string
}

export interface AIChatResponse {
  success: boolean
  response: string
  conversation_id?: string
  suggestions?: string[] | null
}

export const aiChat = async (payload: AIChatRequest): Promise<AIChatResponse> => {
  const { data } = await apiClient.post<AIChatResponse>('/pitch/ai-chat', {
    message: payload.message,
    context: payload.context,
    client_id: payload.clientId,
    conversation_id: payload.conversationId,
  })
  return data
}

export const getConversations = async (clientId?: string): Promise<{ id: string; title?: string; clientId?: string; lastMessage: string; messageCount: number }[]> => {
  const { data } = await apiClient.get<{ conversations: { id: string; title?: string; clientId?: string; lastMessage: string; messageCount: number }[] }>('/pitch/conversations', {
    params: clientId ? { client_id: clientId } : undefined,
  })
  return data.conversations
}

export const getConversationMessages = async (conversationId: string): Promise<{ id: string; text: string; timestamp: string; type: string }[]> => {
  const { data } = await apiClient.get<{ messages: { id: string; text: string; timestamp: string; type: string }[] }>(`/pitch/conversations/${conversationId}/messages`)
  return data.messages
}

export { getErrorMessage }
