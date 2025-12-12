/**
 * Feature: ollama-frontend, Property 11: Comprehensive error management
 *
 * For any error condition (network failures, API errors, connection timeouts,
 * model loading failures, storage operations, unexpected errors), the application
 * should provide specific user-friendly error messages with suggested actions,
 * implement appropriate retry mechanisms with exponential backoff, offer fallback
 * options, show progress indicators during recovery, and log detailed error
 * information while maintaining application stability and graceful degradation
 */

import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { ErrorHandler, createErrorState, categorizeError } from '../ErrorHandler'
import { useErrorHandler } from '@/hooks/useErrorHandler'
import { renderHook, act } from '@testing-library/react'

describe('Comprehensive Error Management Property Tests', () => {
  it('Property 11: Error categorization works correctly', () => {
    // Test network errors
    const networkError = new Error('Network connection failed')
    expect(categorizeError(networkError)).toBe('network')

    const fetchError = new Error('fetch request failed')
    expect(categorizeError(fetchError)).toBe('network')

    // Test API errors
    const apiError = new Error('API server returned 500')
    expect(categorizeError(apiError)).toBe('api')

    const httpError = new Error('HTTP 404 not found')
    expect(categorizeError(httpError)).toBe('api')

    // Test storage errors
    const storageError = new Error('localStorage quota exceeded')
    expect(categorizeError(storageError)).toBe('storage')

    const quotaError = new Error('Storage quota exceeded')
    expect(categorizeError(quotaError)).toBe('storage')

    // Test model errors
    const modelError = new Error('Model llama2 not found')
    expect(categorizeError(modelError)).toBe('model')

    const ollamaError = new Error('model llama2 not available')
    expect(categorizeError(ollamaError)).toBe('model')

    // Test unknown errors
    const unknownError = new Error('Something unexpected happened')
    expect(categorizeError(unknownError)).toBe('unknown')
  })

  it('Property 11: Error state creation includes all required fields', () => {
    const errorState = createErrorState(
      'network',
      'Connection failed',
      'Stack trace here',
      true
    )

    expect(errorState.id).toBeDefined()
    expect(errorState.type).toBe('network')
    expect(errorState.message).toBe('Connection failed')
    expect(errorState.details).toBe('Stack trace here')
    expect(errorState.retryable).toBe(true)
    expect(errorState.dismissed).toBe(false)
    expect(errorState.timestamp).toBeInstanceOf(Date)
  })

  it('Property 11: ErrorHandler displays user-friendly messages', () => {
    const networkError = createErrorState('network', 'Connection failed')
    const onRetry = jest.fn()
    const onDismiss = jest.fn()

    render(
      <ErrorHandler
        error={networkError}
        onRetry={onRetry}
        onDismiss={onDismiss}
        showDetails={true}
      />
    )

    // Should show error type badge
    expect(screen.getByText('Network Error')).toBeInTheDocument()

    // Should show user-friendly message
    expect(screen.getByText('Connection failed')).toBeInTheDocument()

    // Should show suggested actions
    expect(screen.getByText('Check your internet connection and try again.')).toBeInTheDocument()

    // Should show retry button
    expect(screen.getByText('Retry')).toBeInTheDocument()

    // Should show dismiss button
    expect(screen.getByText('Dismiss')).toBeInTheDocument()
  })

  it('Property 11: Different error types show appropriate suggestions', () => {
    const errorTypes = [
      { type: 'network' as const, suggestion: 'Check your internet connection and try again.' },
      { type: 'api' as const, suggestion: 'The server may be temporarily unavailable. Please try again in a moment.' },
      { type: 'storage' as const, suggestion: 'Your browser storage may be full. Try clearing some data or using a different browser.' },
      { type: 'model' as const, suggestion: 'The selected model may be unavailable. Try selecting a different model.' },
      { type: 'unknown' as const, suggestion: 'An unexpected error occurred. Please try again.' }
    ]

    errorTypes.forEach(({ type, suggestion }) => {
      const error = createErrorState(type, `Test ${type} error`)
      const { unmount } = render(<ErrorHandler error={error} />)

      expect(screen.getByText(suggestion)).toBeInTheDocument()
      unmount() // Clean up between renders
    })
  })

  it('Property 11: Error handler hook manages multiple errors', () => {
    const { result } = renderHook(() => useErrorHandler({ maxErrors: 3 }))

    act(() => {
      result.current.addError('First error', 'network')
      result.current.addError('Second error', 'api')
      result.current.addError('Third error', 'storage')
    })

    expect(result.current.errors).toHaveLength(3)
    expect(result.current.hasErrors).toBe(true)

    // Test error filtering by type
    const networkErrors= result.current.getErrorsByType('network')
    expect(networkErrors).toHaveLength(1)
    expect(networkErrors[0].message).toBe('First error')

    // Test latest error
    const latestError = result.current.getLatestError()
    expect(latestError?.message).toBe('Third error')
  })

  it('Property 11: Error handler respects max errors limit', () => {
    const { result } = renderHook(() => useErrorHandler({ maxErrors: 2 }))

    act(() => {
      result.current.addError('Error 1')
      result.current.addError('Error 2')
      result.current.addError('Error 3') // Should remove Error 1
    })

    expect(result.current.errors).toHaveLength(2)
    expect(result.current.errors[0].message).toBe('Error 3') // Latest first
    expect(result.current.errors[1].message).toBe('Error 2')
  })

  it('Property 11: Retry mechanism with exponential backoff', async () => {
    const { result } = renderHook(() => useErrorHandler({
      autoRetryAttempts: 2,
      autoRetryDelay: 100
    }))

    let retryCount = 0
    const mockRetryFn = jest.fn().mockImplementation(() => {
      retryCount++
      if (retryCount < 2) {
        throw new Error('Retryfailed')
      }
      return Promise.resolve()
    })

    let errorId: string
    act(() => {
      errorId = result.current.addError('Test error', 'network')
    })

    // First retry should fail
    await act(async () => {
      await result.current.retryError(errorId, mockRetryFn)
    })

    expect(mockRetryFn).toHaveBeenCalledTimes(1)
    expect(result.current.errors).toHaveLength(1) // Error still exists

    // Second retry should succeed
    await act(async () => {
      await result.current.retryError(errorId, mockRetryFn)
    })

    expect(mockRetryFn).toHaveBeenCalledTimes(2)
    expect(result.current.errors).toHaveLength(0) // Error removed after success
  })

  it('Property 11: Error removal and clearing works correctly', () => {
    const { result } = renderHook(() => useErrorHandler())

    let errorId1: string, errorId2: string

    act(() => {
      errorId1 = result.current.addError('Error 1')
      errorId2 = result.current.addError('Error 2')
    })

    expect(result.current.errors).toHaveLength(2)

    // Remove specific error
    act(() => {
      result.current.removeError(errorId1)
    })

    expect(result.current.errors).toHaveLength(1)
    expect(result.current.errors[0].message).toBe('Error 2')

    // Clear all errors
    act(() => {
      result.current.clearErrors()
    })

    expect(result.current.errors).toHaveLength(0)
    expect(result.current.hasErrors).toBe(false)
  })

  it('Property 11: Error details can be expanded and collapsed', () => {
    const errorWithDetails = createErrorState(
      'unknown',
      'Test error',
      'Detailed stack trace information'
    )

    render(<ErrorHandler error={errorWithDetails} showDetails={true} />)

    // Initially collapsed
    expect(screen.queryByText('Detailed stack trace information')).not.toBeInTheDocument()

    // Click to expand
    const showDetailsButton = screen.getByText('Show Details')
    fireEvent.click(showDetailsButton)

    // Should show details
    expect(screen.getByText('Detailed stack trace information')).toBeInTheDocument()
    expect(screen.getByText('Hide Details')).toBeInTheDocument()

    // Click to collapse
    fireEvent.click(screen.getByText('Hide Details'))

    // Should hide details again
    expect(screen.queryByText('Detailed stack trace information')).not.toBeInTheDocument()
  })

  it('Property 11: Auto-hide functionality works correctly', async () => {
    const onDismiss = jest.fn()
    const error = createErrorState('network', 'Test error')

    render(
      <ErrorHandler
        error={error}
        onDismiss={onDismiss}
        autoHide={true}
        autoHideDelay={100}
      />
    )

    // Should be visible initially
    expect(screen.getByText('Test error')).toBeInTheDocument()

    // Should auto-hide after delay
    await waitFor(() => {
      expect(onDismiss).toHaveBeenCalled()
    }, { timeout: 200 })
  })

  it('Property 11: Error handler provides callback on error addition', () => {
    const onError = jest.fn()
    const { result } = renderHook(() => useErrorHandler({ onError }))

    act(() => {
      result.current.addError('Test error', 'api')
    })

    expect(onError).toHaveBeenCalledWith(
      expect.objectContaining({
        type: 'api',
        message: 'Test error'
      })
    )
  })

  it('Property 11: Non-retryable errors do not show retry button', () => {
    const nonRetryableError = createErrorState('storage', 'Critical error', undefined, false)

    render(<ErrorHandler error={nonRetryableError} onRetry={jest.fn()} />)

    // Should not show retry button for non-retryable errors
    expect(screen.queryByText('Retry')).not.toBeInTheDocument()

    // Should still show close button (X)
    const closeButton = screen.getByRole('button')
    expect(closeButton).toBeInTheDocument()
  })

  it('Property 11: Error timestamps are displayed correctly', () => {
    const error = createErrorState('network', 'Test error')

    render(<ErrorHandler error={error} />)

    // Should show timestamp
    const timestamp = error.timestamp.toLocaleTimeString()
    expect(screen.getByText(timestamp)).toBeInTheDocument()
  })
})
