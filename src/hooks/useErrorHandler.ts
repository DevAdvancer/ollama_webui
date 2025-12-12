import { useState, useCallback, useRef } from 'react'
import { ErrorState, ErrorType, createErrorState, categorizeError } from '@/components/ui/ErrorHandler'

interface UseErrorHandlerOptions {
  maxErrors?: number
  autoRetryAttempts?: number
  autoRetryDelay?: number
  onError?: (error: ErrorState) => void
}

interface UseErrorHandlerReturn {
  errors: ErrorState[]
  addError: (error: Error | string, type?: ErrorType, retryable?: boolean) => string
  removeError: (id: string) => void
  clearErrors: () => void
  retryError: (id: string, retryFn?: () => Promise<void>) => Promise<void>
  hasErrors: boolean
  getErrorsByType: (type: ErrorType) => ErrorState[]
  getLatestError: () => ErrorState | null
}

export function useErrorHandler(options: UseErrorHandlerOptions = {}): UseErrorHandlerReturn {
  const {
    maxErrors = 10,
    autoRetryAttempts = 3,
    autoRetryDelay = 1000,
    onError
  } = options

  const [errors, setErrors] = useState<ErrorState[]>([])
  const retryCountsRef = useRef<Map<string, number>>(new Map())

  const addError = useCallback((
    error: Error | string,
    type?: ErrorType,
    retryable: boolean = true
  ): string => {
    const errorMessage = typeof error === 'string' ? error : error.message
    const errorDetails = error instanceof Error ? error.stack : undefined
    const errorType = type || (error instanceof Error ? categorizeError(error) : 'unknown')

    const errorState = createErrorState(errorType, errorMessage, errorDetails, retryable)

    setErrors(prev => {
      const newErrors = [errorState, ...prev].slice(0, maxErrors)
      return newErrors
    })

    // Call the onError callback if provided
    if (onError) {
      onError(errorState)
    }

    // Log error for debugging
    console.error(`[${errorType.toUpperCase()}] ${errorMessage}`, error)

    return errorState.id
  }, [maxErrors, onError])

  const removeError = useCallback((id: string) => {
    setErrors(prev => prev.filter(error => error.id !== id))
    retryCountsRef.current.delete(id)
  }, [])

  const clearErrors = useCallback(() => {
    setErrors([])
    retryCountsRef.current.clear()
  }, [])

  const retryError = useCallback(async (id: string, retryFn?: () => Promise<void>) => {
    const error = errors.find(e => e.id === id)
    if (!error || !error.retryable) {
      return
    }

    const currentRetryCount = retryCountsRef.current.get(id) || 0

    if (currentRetryCount >= autoRetryAttempts) {
      // Max retries reached, mark as non-retryable
      setErrors(prev => prev.map(e =>
        e.id === id ? { ...e, retryable: false } : e
      ))
      return
    }

    try {
      // Increment retry count
      retryCountsRef.current.set(id, currentRetryCount + 1)

      // Add delay for exponential backoff
      const delay = autoRetryDelay * Math.pow(2, currentRetryCount)
      await new Promise(resolve => setTimeout(resolve, delay))

      // Execute retry function if provided
      if (retryFn) {
        await retryFn()
      }

      // If successful, remove the error
      removeError(id)
    } catch (retryError) {
      // Retry failed, update error message
      const retryMessage = `Retry ${currentRetryCount + 1}/${autoRetryAttempts} failed: ${
        retryError instanceof Error ? retryError.message : 'Unknown error'
      }`

      setErrors(prev => prev.map(e =>
        e.id === id
          ? {
              ...e,
              message: `${e.message} (${retryMessage})`,
              timestamp: new Date()
            }
          : e
      ))

      // If max retries reached, mark as non-retryable
      if (currentRetryCount + 1 >= autoRetryAttempts) {
        setErrors(prev => prev.map(e =>
          e.id === id ? { ...e, retryable: false } : e
        ))
      }
    }
  }, [errors, autoRetryAttempts, autoRetryDelay, removeError])

  const getErrorsByType = useCallback((type: ErrorType): ErrorState[] => {
    return errors.filter(error => error.type === type)
  }, [errors])

  const getLatestError = useCallback((): ErrorState | null => {
    return errors.length > 0 ? errors[0] : null
  }, [errors])

  const hasErrors = errors.length > 0

  return {
    errors,
    addError,
    removeError,
    clearErrors,
    retryError,
    hasErrors,
    getErrorsByType,
    getLatestError
  }
}

// Utility hook for specific error types
export function useNetworkErrorHandler() {
  const errorHandler = useErrorHandler()

  const addNetworkError = useCallback((error: Error | string) => {
    return errorHandler.addError(error, 'network')
  }, [errorHandler])

  return {
    ...errorHandler,
    addNetworkError
  }
}

export function useApiErrorHandler() {
  const errorHandler = useErrorHandler()

  const addApiError = useCallback((error: Error | string) => {
    return errorHandler.addError(error, 'api')
  }, [errorHandler])

  return {
    ...errorHandler,
    addApiError
  }
}

export function useStorageErrorHandler() {
  const errorHandler = useErrorHandler()

  const addStorageError = useCallback((error: Error | string) => {
    return errorHandler.addError(error, 'storage')
  }, [errorHandler])

  return {
    ...errorHandler,
    addStorageError
  }
}

export function useModelErrorHandler() {
  const errorHandler = useErrorHandler()

  const addModelError = useCallback((error: Error | string) => {
    return errorHandler.addError(error, 'model')
  }, [errorHandler])

  return {
    ...errorHandler,
    addModelError
  }
}
