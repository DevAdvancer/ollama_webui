import { Conversation, Message } from '@/types'
import { nanoid } from 'nanoid'

/**
 * Create a new conversation
 */
export function createConversation(model: string, title?: string): Conversation {
  const now = new Date()

  return {
    id: nanoid(),
    title: title || 'New Conversation',
    messages: [],
    model,
    createdAt: now,
    updatedAt: now,
  }
}

/**
 * Create a new message
 */
export function createMessage(
  role: 'user' | 'assistant',
  content: string,
  thinking?: string,
  metadata?: Message['metadata']
): Message {
  return {
    id: nanoid(),
    role,
    content,
    timestamp: new Date(),
    thinking,
    metadata,
  }
}

/**
 * Add a message to a conversation
 */
export function addMessageToConversation(
  conversation: Conversation,
  message: Message
): Conversation {
  return {
    ...conversation,
    messages: [...conversation.messages, message],
    updatedAt: new Date(),
  }
}

/**
 * Update the last message in a conversation (useful for streaming)
 */
export function updateLastMessage(
  conversation: Conversation,
  content: string,
  thinking?: string
): Conversation {
  if (conversation.messages.length === 0) {
    return conversation
  }

  const messages = [...conversation.messages]
  const lastMessage = messages[messages.length - 1]

  messages[messages.length - 1] = {
    ...lastMessage,
    content,
    thinking,
  }

  return {
    ...conversation,
    messages,
    updatedAt: new Date(),
  }
}

/**
 * Generate a conversation title from the first user message
 */
export function generateConversationTitle(conversation: Conversation): string {
  const firstUserMessage = conversation.messages.find(m => m.role === 'user')

  if (!firstUserMessage) {
    return 'New Conversation'
  }

  // Take first 50 characters and add ellipsis if longer
  const title = firstUserMessage.content.trim()
  return title.length > 50 ? title.substring(0, 47) + '...' : title
}

/**
 * Update conversation title
 */
export function updateConversationTitle(
  conversation: Conversation,
  title: string
): Conversation {
  return {
    ...conversation,
    title,
    updatedAt: new Date(),
  }
}

/**
 * Clear all messages from a conversation
 */
export function clearConversationMessages(conversation: Conversation): Conversation {
  return {
    ...conversation,
    messages: [],
    updatedAt: new Date(),
  }
}

/**
 * Get conversation statistics
 */
export function getConversationStats(conversation: Conversation) {
  const messageCount = conversation.messages.length
  const userMessages = conversation.messages.filter(m => m.role === 'user').length
  const assistantMessages = conversation.messages.filter(m => m.role === 'assistant').length

  const totalTokens = conversation.messages.reduce((sum, msg) => {
    return sum + (msg.metadata?.tokens || 0)
  }, 0)

  return {
    messageCount,
    userMessages,
    assistantMessages,
    totalTokens,
    createdAt: conversation.createdAt,
    updatedAt: conversation.updatedAt,
  }
}
