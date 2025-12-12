import { Conversation, StorageData } from '@/types'

const STORAGE_KEY = 'ollama-frontend-data'
const STORAGE_VERSION = '1.0'

// Default storage structure
const defaultStorageData: StorageData = {
  conversations: [],
  settings: {
    selectedModel: '',
    sidebarCollapsed: false,
  }
}

/**
 * Get data from localStorage with error handling
 */
export function getStorageData(): StorageData {
  try {
    if (typeof window === 'undefined') {
      return defaultStorageData
    }

    const stored = localStorage.getItem(STORAGE_KEY)
    if (!stored) {
      return defaultStorageData
    }

    const parsed = JSON.parse(stored)

    // Validate and migrate data if needed
    if (!parsed.version || parsed.version !== STORAGE_VERSION) {
      console.log('Storage version mismatch, using defaults')
      return defaultStorageData
    }

    // Convert date strings back to Date objects
    const conversations = parsed.data.conversations.map((conv: any) => ({
      ...conv,
      createdAt: new Date(conv.createdAt),
      updatedAt: new Date(conv.updatedAt),
      messages: conv.messages.map((msg: any) => ({
        ...msg,
        timestamp: new Date(msg.timestamp)
      }))
    }))

    return {
      ...parsed.data,
      conversations
    }
  } catch (error) {
    console.error('Error reading from localStorage:', error)
    return defaultStorageData
  }
}

/**
 * Save data to localStorage with error handling
 */
export function saveStorageData(data: StorageData): boolean {
  try {
    if (typeof window === 'undefined') {
      return false
    }

    const toStore = {
      version: STORAGE_VERSION,
      timestamp: new Date().toISOString(),
      data
    }

    localStorage.setItem(STORAGE_KEY, JSON.stringify(toStore))
    return true
  } catch (error) {
    console.error('Error saving to localStorage:', error)
    return false
  }
}

/**
 * Save a single conversation
 */
export function saveConversation(conversation: Conversation): boolean {
  const data = getStorageData()
  const existingIndex = data.conversations.findIndex(c => c.id === conversation.id)

  if (existingIndex >= 0) {
    data.conversations[existingIndex] = conversation
  } else {
    data.conversations.push(conversation)
  }

  return saveStorageData(data)
}

/**
 * Delete a conversation
 */
export function deleteConversation(conversationId: string): boolean {
  const data = getStorageData()
  data.conversations = data.conversations.filter(c => c.id !== conversationId)
  return saveStorageData(data)
}

/**
 * Get all conversations
 */
export function getConversations(): Conversation[] {
  return getStorageData().conversations
}

/**
 * Get a specific conversation by ID
 */
export function getConversation(id: string): Conversation | null {
  const conversations = getConversations()
  return conversations.find(c => c.id === id) || null
}

/**
 * Update application settings
 */
export function updateSettings(settings: Partial<StorageData['settings']>): boolean {
  const data = getStorageData()
  data.settings = { ...data.settings, ...settings }
  return saveStorageData(data)
}

/**
 * Save selected model to storage
 */
export function saveSelectedModel(modelName: string): boolean {
  return updateSettings({ selectedModel: modelName })
}

/**
 * Get selected model from storage
 */
export function getSelectedModel(): string {
  const data = getStorageData()
  return data.settings.selectedModel
}

/**
 * Get model selection with fallback
 */
export function getSelectedModelWithFallback(availableModels: string[], defaultModel?: string): string {
  const savedModel = getSelectedModel()

  // If saved model exists and is available, use it
  if (savedModel && availableModels.includes(savedModel)) {
    return savedModel
  }

  // If default model is provided and available, use it
  if (defaultModel && availableModels.includes(defaultModel)) {
    return defaultModel
  }

  // Otherwise, use the first available model
  return availableModels.length > 0 ? availableModels[0] : ''
}

/**
 * Clear all storage data
 */
export function clearStorage(): boolean {
  try {
    if (typeof window === 'undefined') {
      return false
    }

    localStorage.removeItem(STORAGE_KEY)
    return true
  } catch (error) {
    console.error('Error clearing localStorage:', error)
    return false
  }
}
