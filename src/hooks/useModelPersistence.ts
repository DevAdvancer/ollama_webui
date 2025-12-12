import { useState, useEffect, useCallback } from 'react'
import { Model } from '@/types'
import {
  getSelectedModel,
  saveSelectedModel,
  getSelectedModelWithFallback
} from '@/lib/storage'

interface UseModelPersistenceOptions {
  models: Model[]
  defaultModel?: string
  onError?: (error: Error) => void
}

interface UseModelPersistenceReturn {
  selectedModel: string
  setSelectedModel: (modelName: string) => Promise<void>
  isLoading: boolean
  error: string | null
  clearError: () => void
  restoreFromStorage: () => void
}

export function useModelPersistence({
  models,
  defaultModel,
  onError
}: UseModelPersistenceOptions): UseModelPersistenceReturn {
  const [selectedModel, setSelectedModelState] = useState<string>('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Get available model names
  const availableModelNames = models.map(m => m.name)

  // Restore model selection from storage
  const restoreFromStorage = useCallback(() => {
    try {
      const restoredModel = getSelectedModelWithFallback(
        availableModelNames,
        defaultModel
      )
      setSelectedModelState(restoredModel)
      setError(null)
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to restore model selection'
      setError(errorMessage)
      if (onError) {
        onError(err instanceof Error ? err : new Error(errorMessage))
      }
    }
  }, [availableModelNames, defaultModel, onError])

  // Set selected model with persistence
  const setSelectedModel = useCallback(async (modelName: string) => {
    setIsLoading(true)
    setError(null)

    try {
      // Validate that the model exists
      if (!availableModelNames.includes(modelName)) {
        throw new Error(`Model "${modelName}" is not available`)
      }

      // Save to storage
      const saved = saveSelectedModel(modelName)
      if (!saved) {
        throw new Error('Failed to save model selection to storage')
      }

      // Update state
      setSelectedModelState(modelName)
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to select model'
      setError(errorMessage)
      if (onError) {
        onError(err instanceof Error ? err : new Error(errorMessage))
      }
      throw err // Re-throw so caller can handle it
    } finally {
      setIsLoading(false)
    }
  }, [availableModelNames, onError])

  // Clear error
  const clearError = useCallback(() => {
    setError(null)
  }, [])

  // Restore from storage whenmodels change
  useEffect(() => {
    if (models.length > 0) {
      restoreFromStorage()
    }
  }, [models.length, restoreFromStorage])

  // Validate current selection when models change
  useEffect(() => {
    if (selectedModel && !availableModelNames.includes(selectedModel)) {
      // Current model is no longer available, restore from storage
      restoreFromStorage()
    }
  }, [selectedModel, availableModelNames, restoreFromStorage])

  return {
    selectedModel,
    setSelectedModel,
    isLoading,
    error,
    clearError,
    restoreFromStorage
  }
}
