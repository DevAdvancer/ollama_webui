'use client'

import { useState, useCallback, useRef } from 'react'
import { Message, Conversation } from '@/types'
import { ollamaClient } from '@/lib/api'
import { createMessage, addMessageToConversation, updateLastMessage } from '@/lib/conversation'

interface StreamingState {
  isStreaming: boolean
  streamingContent: string
  streamingThinking: string
  error: string | null
}

interface UseStreamingChatOptions {
  onMessageComplete?: (message: Message) => void
  onConversationUpdate?: (conversation: Conversation) => void
}

export function useStreamingChat(options: UseStreamingChatOptions = {}) {
  const [streamingState, setStreamingState] = useState<StreamingState>({
    isStreaming: false,
    streamingContent: '',
    streamingThinking: '',
    error: null
  })

  const abortControllerRef = useRef<AbortController | null>(null)

  const sendMessage = useCallback(async (
    conversation: Conversation,
    messageContent: string,
    model: string
  ): Promise<Conversation | null> => {
    // Cancel any existing stream
    if (abortControllerRef.current) {
      abortControllerRef.current.abort()
    }

    // Reset streaming state
    setStreamingState({
      isStreaming: true,
      streamingContent: '',
      streamingThinking: '',
      error: null
    })

    try {
      // Add user message to conversation
      const userMessage = createMessage('user', messageContent)
      let updatedConversation = addMessageToConversation(conversation, userMessage)

      // Create initial assistant message
      const assistantMessage = createMessage('assistant', '', undefined, { model })
      updatedConversation = addMessageToConversation(updatedConversation, assistantMessage)

      // Notify about conversation update
      options.onConversationUpdate?.(updatedConversation)

      let accumulatedContent = ''
      let accumulatedThinking = ''
      let finalThinking = ''

      // Start streaming
      for await (const chunk of ollamaClient.sendMessage(model, messageContent)) {
        // Update accumulated content
        if (chunk.content) {
          accumulatedContent += chunk.content
        }

        // Handle thinking content
        if (chunk.thinking) {
          accumulatedThinking = chunk.thinking
        }

        // Update streaming state
        setStreamingState(prev => ({
          ...prev,
          streamingContent: accumulatedContent,
          streamingThinking: accumulatedThinking
        }))

        // If streaming is done, finalize the message
        if (chunk.done) {
          finalThinking = accumulatedThinking
          break
        }
      }

      // Create final message with complete content
      const finalMessage = createMessage(
        'assistant',
        accumulatedContent,
        finalThinking || undefined,
        {
          model,
          tokens: accumulatedContent.split(' ').length, // Rough token estimate
          duration: Date.now() - assistantMessage.timestamp.getTime()
        }
      )

      // Update the conversation with the final message
      const messages = [...updatedConversation.messages]
      messages[messages.length - 1] = finalMessage

      const finalConversation = {
        ...updatedConversation,
        messages,
        updatedAt: new Date()
      }

      // Reset streaming state
      setStreamingState({
        isStreaming: false,
        streamingContent: '',
        streamingThinking: '',
        error: null
      })

      // Notify about completion
      options.onMessageComplete?.(finalMessage)
      options.onConversationUpdate?.(finalConversation)

      return finalConversation

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred'

      setStreamingState(prev => ({
        ...prev,
        isStreaming: false,
        error: errorMessage
      }))

      console.error('Streaming chat error:', error)
      return null
    }
  }, [options])

  const cancelStream = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort()
    }

    ollamaClient.cancelRequest()

    setStreamingState({
      isStreaming: false,
      streamingContent: '',
      streamingThinking: '',
      error: null
    })
  }, [])

  const clearError = useCallback(() => {
    setStreamingState(prev => ({
      ...prev,
      error: null
    }))
  }, [])

  return {
    ...streamingState,
    sendMessage,
    cancelStream,
    clearError
  }
}
