'use client'

import { useState, useEffect, useCallback } from 'react'
import { Model } from '@/types'
import { ollamaClient, isOllamaApiError } from '@/lib/api'
import { updateSettings, getStorageData } from '@/lib/storage'

interface UseModelsOptions {
  autoRefresh?: boolean
  refreshInterval?: number
}

export function useModels(options: UseModelsOptions = {}) {
  const [models, setModels] = useState<Model[]>([])
  const [selectedModel, setSelectedModel] = useState<string>('')
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [isHealthy, setIsHealthy] = useState<boolean | null>(null)

  // Load selected model from storage
  useEffect(() => {
    const stored = getStorageData()
    if (stored.settings.selectedModel) {
      setSelectedModel(stored.settings.selectedModel)
    }
  }, [])

  // Fetch models from Ollama API
  const fetchModels = useCallback(async () => {
    setIsLoading(true)
    setError(null)

    try {
      // First check if Ollama is healthy
      const healthy = await ollamaClient.checkHealth()
      setIsHealthy(healthy)

      if (!healthy) {
        throw new Error('Ollama API is not available. Make sure Ollama is running.')
      }

      const fetchedModels = await ollamaClient.getModels()
      setModels(fetchedModels)

      // If no model is selected and we have models, select the first one
      if (!selectedModel && fetchedModels.length > 0) {
        const defaultModel = fetchedModels[0].name
        setSelectedModel(defaultModel)
        updateSettings({ selectedModel: defaultModel })
      }

      // Validate that the selected model still exists
      if (selectedModel && !fetchedModels.find(m => m.name === selectedModel)) {
        const newDefault = fetchedModels.length > 0 ? fetchedModels[0].name : ''
        setSelectedModel(newDefault)
        if (newDefault) {
          updateSettings({ selectedModel: newDefault })
        }
      }

    } catch (err) {
      const errorMessage = isOllamaApiError(err)
        ? err.message
        : err instanceof Error
        ? err.message
        : 'Failed to fetch models'

      setError(errorMessage)
      setIsHealthy(false)
      console.error('Failed to fetch models:', err)
    } finally {
      setIsLoading(false)
    }
  }, [selectedModel])

  // Select a model
  const selectModel = useCallback((modelName: string) => {
    const model = models.find(m => m.name === modelName)
    if (!model) {
      console.warn(`Model ${modelName} not found in available models`)
      return false
    }

    if (model.status !== 'available') {
      console.warn(`Model ${modelName} is not available (status: ${model.status})`)
      return false
    }

    setSelectedModel(modelName)
    updateSettings({ selectedModel: modelName })
    return true
  }, [models])

  // Get the currently selected model object
  const currentModel = models.find(m => m.name === selectedModel) || null

  // Refresh models
  const refreshModels = useCallback(() => {
    fetchModels()
  }, [fetchModels])

  // Clear error
  const clearError = useCallback(() => {
    setError(null)
  }, [])

  // Check if a model is thinking-capable
  const isThinkingModel = useCallback((modelName: string) => {
    const model = models.find(m => m.name === modelName)
    return model?.isThinking || false
  }, [models])

  // Get models by capability
  const getModelsByCapability = useCallback((capability: string) => {
    return models.filter(model =>
      model.capabilities?.includes(capability) || false
    )
  }, [models])

  // Get model statistics
  const getModelStats = useCallback(() => {
    const total = models.length
    const available = models.filter(m => m.status === 'available').length
    const thinking = models.filter(m => m.isThinking).length
    const coding = models.filter(m => m.capabilities?.includes('coding')).length
    const vision = models.filter(m => m.capabilities?.includes('vision')).length

    return {
      total,
      available,
      thinking,
      coding,
      vision,
      loading: models.filter(m => m.status === 'loading').length,
      error: models.filter(m => m.status === 'error').length
    }
  }, [models])

  // Initial fetch
  useEffect(() => {
    fetchModels()
  }, [fetchModels])

  // Auto-refresh if enabled
  useEffect(() => {
    if (!options.autoRefresh || !options.refreshInterval) return

    const interval = setInterval(fetchModels, options.refreshInterval)
    return () => clearInterval(interval)
  }, [options.autoRefresh, options.refreshInterval, fetchModels])

  return {
    // State
    models,
    selectedModel,
    currentModel,
    isLoading,
    error,
    isHealthy,

    // Actions
    selectModel,
    refreshModels,
    clearError,

    // Utilities
    isThinkingModel,
    getModelsByCapability,
    getModelStats
  }
}
