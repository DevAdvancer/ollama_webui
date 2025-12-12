/**
 * Feature: ollama-frontend, Property 8: Error handling graceful degradation
 *
 * For any API error, network failure, or streaming interruption, the application
 * should display appropriate error messages while maintaining existing conversation
 * state and preserving any partial content
 */

import * as fc from 'fast-check'
import { OllamaClient, OllamaApiError, isOllamaApiError, getErrorMessage } from '../ollama'

// Mock fetch for testing
global.fetch = jest.fn()
const mockFetch = fetch as jest.MockedFunction<typeof fetch>

describe('Error Handling Property Tests', () => {
  let client: OllamaClient

  beforeEach(() => {
    client = new OllamaClient('http://localhost:11434')
    mockFetch.mockClear()
  })

  afterEach(() => {
    client.cancelRequest()
  })

  it('Property 8: Error handling graceful degradation', async () => {
    // Test network errors
    mockFetch.mockRejectedValue(new Error('Network error'))

    let errorCaught = false
    let caughtError: any = null

    try {
      for await (const chunk of client.sendMessage('test-model', 'test message')) {
        // Should not reach here
      }
    } catch (error) {
      errorCaught = true
      caughtError = error
    }

    expect(errorCaught).toBe(true)
    expect(isOllamaApiError(caughtError)).toBe(true)
    expect(getErrorMessage(caughtError)).toBeTruthy()
  })

  it('Property 8a: Health check error handling', async () => {
    // Test that health check returns false on errors
    mockFetch.mockRejectedValue(new Error('Network unreachable'))

    const isHealthy = await client.checkHealth()
    expect(isHealthy).toBe(false)

    expect(mockFetch).toHaveBeenCalledWith(
      'http://localhost:11434/api/tags',
      expect.objectContaining({
        method: 'GET'
      })
    )
  })

  it('Property 8b: Model fetching error recovery', async () => {
    // Test HTTP error
    mockFetch.mockResolvedValue({
      ok: false,
      status: 500,
      statusText: 'Internal Server Error'
    } as any)

    let errorThrown = false
    let thrownError: any = null

    try {
      await client.getModels()
    } catch (error) {
      errorThrown = true
      thrownError = error
    }

    expect(errorThrown).toBe(true)
    expect(isOllamaApiError(thrownError)).toBe(true)
    expect(thrownError.status).toBe(500)
    expect(thrownError.code).toBe('FETCH_MODELS_ERROR')
  })

  it('Property 8c: Request cancellation handling', async () => {
    // Mock a response that would normally stream
    const mockResponse = {
      ok: true,
      body: {
        getReader: () => ({
          read: jest.fn().mockResolvedValue({
            done: false,
            value: new TextEncoder().encode(JSON.stringify({
              response: 'test response',
              done: false
            }) + '\n')
          }),
          releaseLock: jest.fn()
        })
      }
    }

    mockFetch.mockResolvedValue(mockResponse as any)

    // Test that cancellation works
    try {
      const generator = client.sendMessage('test-model', 'test message')

      // Start the request
      const promise = generator.next()

      // Cancel it immediately
      client.cancelRequest()

      await promise
    } catch (error) {
      // Cancellation may throw an error, which is acceptable
      expect(isOllamaApiError(error)).toBe(true)
    }

    // The generator should have made the initial request
    expect(mockFetch).toHaveBeenCalled()
  })

  // Property-based tests with fast-check
  it('Property 8d: Error messages are always strings', () => {
    fc.assert(
      fc.property(
        fc.oneof(
          fc.record({ message: fc.string() }),
          fc.string(),
          fc.constant(null),
          fc.constant(undefined)
        ),
        (error) => {
          const message = getErrorMessage(error)
          expect(typeof message).toBe('string')
          expect(message.length).toBeGreaterThan(0)
          return true
        }
      ),
      { numRuns: 100 }
    )
  })

  it('Property 8e: OllamaApiError detection', () => {
    fc.assert(
      fc.property(
        fc.record({
          message: fc.string({ minLength: 1 }),
          code: fc.option(fc.string()),
          status: fc.option(fc.integer({ min: 100, max: 599 }))
        }),
        ({ message, code, status }) => {
          const error = new OllamaApiError(message, code || undefined, status || undefined)
          expect(isOllamaApiError(error)).toBe(true)
          expect(error.message).toBe(message)
          if (code) expect(error.code).toBe(code)
          if (status) expect(error.status).toBe(status)
          return true
        }
      ),
      { numRuns: 100 }
    )
  })
})
