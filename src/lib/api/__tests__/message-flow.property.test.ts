/**
 * Feature: ollama-frontend, Property 2: Message flow consistency
 *
 * For any valid user message, submitting it should result in the message being
 * added to the conversation history, sent to the API, and the response being
 * displayed and stored
 */

import { OllamaClient, OllamaApiError } from '../ollama'

// Mock fetch for testing
global.fetch = jest.fn()
const mockFetch = fetch as jest.MockedFunction<typeof fetch>

describe('Message Flow Consistency Property Tests', () => {
  let client: OllamaClient

  beforeEach(() => {
    client = new OllamaClient('http://localhost:11434')
    mockFetch.mockClear()
  })

  afterEach(() => {
    client.cancelRequest()
  })

  it('Property 2: Message flow consistency', async () => {
    // Mock successful streaming response
    const mockResponse = {
      ok: true,
      body: {
        getReader: () => ({
          read: jest.fn()
            .mockResolvedValueOnce({
              done: false,
              value: new TextEncoder().encode(JSON.stringify({
                response: 'Test response',
                done: false
              }) + '\n')
            })
            .mockResolvedValueOnce({
              done: false,
              value: new TextEncoder().encode(JSON.stringify({
                response: ' content',
                done: true
              }) + '\n')
            })
            .mockResolvedValue({ done: true, value: undefined }),
          releaseLock: jest.fn()
        })
      }
    }

    mockFetch.mockResolvedValue(mockResponse as any)

    // Test the streaming message flow
    const responses: string[] = []
    let finalDone = false

    for await (const chunk of client.sendMessage('test-model', 'test message')) {
      responses.push(chunk.content)
      if (chunk.done) {
        finalDone = true
        break
      }
    }

    // Verify the request was made correctly
    expect(mockFetch).toHaveBeenCalledWith(
      'http://localhost:11434/api/generate',
      expect.objectContaining({
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      })
    )

    // Verify we received responses
    expect(responses.length).toBeGreaterThan(0)
    expect(finalDone).toBe(true)
  })

  it('Property 2a: Error handling preserves message context', async () => {
    // Mock error response
    mockFetch.mockResolvedValue({
      ok: false,
      status: 500,
      statusText: 'Internal Server Error'
    } as any)

    let errorThrown = false
    let thrownError: any = null

    try {
      for await (const chunk of client.sendMessage('test-model', 'test message')) {
        // Should not reach here
      }
    } catch (error) {
      errorThrown = true
      thrownError = error
    }

    // Should throw an error for failed requests
    expect(errorThrown).toBe(true)
    expect(thrownError).toBeInstanceOf(OllamaApiError)
    expect(thrownError.status).toBe(500)

    // Verify the request was still made with correct parameters
    expect(mockFetch).toHaveBeenCalledWith(
      'http://localhost:11434/api/generate',
      expect.objectContaining({
        method: 'POST',
      })
    )
  })

  it('Property 2b: Thinking model content separation', async () => {
    const thinkingContent = 'Let me think about this...'
    const finalContent = 'Here is my answer.'
    const responseWithThinking = `<thinking>${thinkingContent}</thinking>${finalContent}`

    const mockResponse = {
      ok: true,
      body: {
        getReader: () => ({
          read: jest.fn()
            .mockResolvedValueOnce({
              done: false,
              value: new TextEncoder().encode(JSON.stringify({
                response: responseWithThinking,
                done: true
              }) + '\n')
            })
            .mockResolvedValue({ done: true, value: undefined }),
          releaseLock: jest.fn()
        })
      }
    }

    mockFetch.mockResolvedValue(mockResponse as any)

    const responses: Array<{ content: string; thinking?: string }> = []

    for await (const chunk of client.sendMessage('test-model', 'test message')) {
      responses.push({
        content: chunk.content,
        thinking: chunk.thinking
      })
      if (chunk.done) break
    }

    // Should have received at least one response
    expect(responses.length).toBeGreaterThan(0)

    const lastResponse = responses[responses.length - 1]

    // Thinking content should be extracted
    expect(lastResponse.thinking).toBe(thinkingContent)

    // Final content should not contain thinking tags
    expect(lastResponse.content).toBe(finalContent)
    expect(lastResponse.content).not.toContain('<thinking>')
    expect(lastResponse.content).not.toContain('</thinking>')
  })
})
