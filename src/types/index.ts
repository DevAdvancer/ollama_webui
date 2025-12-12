// Core message types
export interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: Date
  thinking?: string
  metadata?: {
    model?: string
    tokens?: number
    duration?: number
  }
}

// Conversation management
export interface Conversation {
  id: string
  title: string
  messages: Message[]
  model: string
  createdAt: Date
  updatedAt: Date
  settings?: {
    temperature?: number
    maxTokens?: number
  }
}

// Model information
export interface Model {
  name: string
  displayName: string
  size: string
  isThinking: boolean
  status: 'available' | 'loading' | 'error'
  capabilities?: string[]
}

// Application state
export interface AppState {
  conversations: Conversation[]
  activeConversationId: string | null
  availableModels: Model[]
  selectedModel: string
  isLoading: boolean
  streamingContent: string
  sidebarCollapsed: boolean
}

// API response types
export interface OllamaModelResponse {
  models: Array<{
    name: string
    model: string
    size: number
    digest: string
    details: {
      format: string
      family: string
      families: string[]
      parameter_size: string
      quantization_level: string
    }
  }>
}

export interface OllamaChatResponse {
  model: string
  created_at: string
  response?: string
  message?: {
    role: string
    content: string
  }
  done: boolean
}

// Storage types
export interface StorageData {
  conversations: Conversation[]
  settings: {
    selectedModel: string
    sidebarCollapsed: boolean
  }
}

// Error types
export interface ApiError {
  message: string
  code?: string
  status?: number
}

// UI component props
export interface ChatMessage {
  message: Message
  isStreaming?: boolean
}

export interface ConversationListItem {
  conversation: Conversation
  isActive: boolean
  onClick: () => void
}

export interface ModelSelectorProps {
  models: Model[]
  selectedModel: string
  onModelSelect: (modelName: string) => void
  isLoading?: boolean
}
