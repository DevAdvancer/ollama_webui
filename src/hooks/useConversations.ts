'use client'

import { useState, useEffect, useCallback } from 'react'
import { Conversation, Message } from '@/types'
import {
  getConversations,
  saveConversation,
  deleteConversation as deleteStoredConversation,
  getStorageData,
  updateSettings
} from '@/lib/storage'
import {
  createConversation,
  generateConversationTitle,
  updateConversationTitle
} from '@/lib/conversation'

interface UseConversationsOptions {
  autoSave?: boolean
}

export function useConversations(options: UseConversationsOptions = { autoSave: true }) {
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  // Load conversations from storage on mount
  useEffect(() => {
    const loadConversations = () => {
      try {
        const stored = getConversations()
        setConversations(stored)

        // Set the most recent conversation as active if none is selected
        if (stored.length > 0 && !activeConversationId) {
          const mostRecent = stored.reduce((latest, conv) =>
            conv.updatedAt > latest.updatedAt ? conv : latest
          )
          setActiveConversationId(mostRecent.id)
        }
      } catch (error) {
        console.error('Failed to load conversations:', error)
      } finally {
        setIsLoading(false)
      }
    }

    loadConversations()
  }, [activeConversationId])

  // Get the currently active conversation
  const activeConversation = conversations.find(c => c.id === activeConversationId) || null

  // Create a new conversation
  const createNewConversation = useCallback((model: string, title?: string) => {
    const newConversation = createConversation(model, title)

    setConversations(prev => [newConversation, ...prev])
    setActiveConversationId(newConversation.id)

    if (options.autoSave) {
      saveConversation(newConversation)
    }

    return newConversation
  }, [options.autoSave])

  // Update an existing conversation
  const updateConversation = useCallback((updatedConversation: Conversation) => {
    setConversations(prev =>
      prev.map(conv =>
        conv.id === updatedConversation.id ? updatedConversation : conv
      )
    )

    if (options.autoSave) {
      saveConversation(updatedConversation)
    }
  }, [options.autoSave])

  // Delete a conversation
  const deleteConversation = useCallback((conversationId: string) => {
    setConversations(prev => prev.filter(conv => conv.id !== conversationId))

    // If the deleted conversation was active, select another one
    if (activeConversationId === conversationId) {
      const remaining = conversations.filter(conv => conv.id !== conversationId)
      setActiveConversationId(remaining.length > 0 ? remaining[0].id : null)
    }

    if (options.autoSave) {
      deleteStoredConversation(conversationId)
    }
  }, [activeConversationId, conversations, options.autoSave])

  // Rename a conversation
  const renameConversation = useCallback((conversationId: string, newTitle: string) => {
    const conversation = conversations.find(c => c.id === conversationId)
    if (!conversation) return

    const updatedConversation = updateConversationTitle(conversation, newTitle)
    updateConversation(updatedConversation)
  }, [conversations, updateConversation])

  // Auto-generate title for a conversation based on first message
  const autoGenerateTitle = useCallback((conversationId: string) => {
    const conversation = conversations.find(c => c.id === conversationId)
    if (!conversation || conversation.messages.length === 0) return

    const generatedTitle = generateConversationTitle(conversation)
    if (generatedTitle !== conversation.title) {
      renameConversation(conversationId, generatedTitle)
    }
  }, [conversations, renameConversation])

  // Select a conversation as active
  const selectConversation = useCallback((conversationId: string | null) => {
    setActiveConversationId(conversationId)

    // Save the selected conversation to settings
    if (options.autoSave && conversationId) {
      updateSettings({ selectedModel: conversationId })
    }
  }, [options.autoSave])

  // Clear all conversations
  const clearAllConversations = useCallback(() => {
    setConversations([])
    setActiveConversationId(null)

    if (options.autoSave) {
      // This would require a clearAllConversations function in storage
      conversations.forEach(conv => deleteStoredConversation(conv.id))
    }
  }, [conversations, options.autoSave])

  // Get conversations grouped by date
  const getGroupedConversations = useCallback(() => {
    const grouped = conversations.reduce((acc, conversation) => {
      const date = conversation.updatedAt.toDateString()
      if (!acc[date]) {
        acc[date] = []
      }
      acc[date].push(conversation)
      return acc
    }, {} as Record<string, Conversation[]>)

    // Sort groups by date (newest first) and conversations within groups by update time
    return Object.entries(grouped)
      .sort(([a], [b]) => new Date(b).getTime() - new Date(a).getTime())
      .map(([date, convs]) => ({
        date,
        conversations: convs.sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime())
      }))
  }, [conversations])

  // Search conversations
  const searchConversations = useCallback((query: string) => {
    if (!query.trim()) return conversations

    const lowercaseQuery = query.toLowerCase()
    return conversations.filter(conversation =>
      conversation.title.toLowerCase().includes(lowercaseQuery) ||
      conversation.messages.some(message =>
        message.content.toLowerCase().includes(lowercaseQuery)
      )
    )
  }, [conversations])

  return {
    // State
    conversations,
    activeConversation,
    activeConversationId,
    isLoading,

    // Actions
    createNewConversation,
    updateConversation,
    deleteConversation,
    renameConversation,
    autoGenerateTitle,
    selectConversation,
    clearAllConversations,

    // Utilities
    getGroupedConversations,
    searchConversations
  }
}
