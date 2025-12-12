/**
 * Simplified API tests to verify basic functionality
 */

import { OllamaClient, OllamaApiError, isOllamaApiError, getErrorMessage } from '../ollama'

// Mock fetch for testing
global.fetch = jest.fn()
const mockFetch = fetch as jest.MockedFunction<typeof fetch>

describe('Ollama API Client Tests', () => {
  let client: OllamaClient

  beforeEach(() => {
    client = new OllamaClient('http://localhost:11434')
    mockFetch.mockClear()
  })

  afterEach(() => {
    client.cancelRequest()
  })

  describe('Health Check', () => {
    it('should return true for successful health check', async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        status: 200
      } as any)

      const result = await client.checkHealth()
      expect(result).toBe(true)
      expect(mockFetch).toHaveBeenCalledWith(
        'http://localhost:11434/api/tags',
        expect.objectContaining({ method: 'GET' })
      )
    })

    it('should return false for failed health check', async () => {
      mockFetch.mockRejectedValue(new Error('Network error'))

      const result = await client.checkHealth()
      expect(result).toBe(false)
    })
  })

  describe('Model Fetching', () => {
    it('should fetch and format models correctly', async () => {
      const mockModelsResponse = {
        models: [
          {
            name: 'llama2:7b',
            model: 'llama2:7b',
            size: 3825819519,
            digest: 'abc123',
            details: {
              format: 'gguf',
              family: 'llama',
              families: ['llama'],
              parameter_size: '7B',
              quantization_level: 'Q4_0'
            }
          }
        ]
      }

      mockFetch.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(mockModelsResponse)
      } as any)

      const models = await client.getModels()

      expect(models).toHaveLength(1)
      expect(models[0]).toMatchObject({
        name: 'llama2:7b',
        displayName: 'llama2',
        status: 'available'
      })
      expect(models[0].size).toContain('GB') // Should format size
    })

    it('should throw OllamaApiError for failed model fetch', async () => {
      mockFetch.mockResolvedValue({
        ok: false,
        status: 500,
        statusText: 'Internal Server Error'
      } as any)

      await expect(client.getModels()).rejects.toThrow(OllamaApiError)
    })
  })

  describe('Message Sending', () => {
    it('should handle streaming response correctly', async () => {
      const mockResponse = {
        ok: true,
        body: {
          getReader: () => ({
            read: jest.fn()
              .mockResolvedValueOnce({
                done: false,
                value: new TextEncoder().encode(JSON.stringify({
                  response: 'Hello',
                  done: false
                }) + '\n')
              })
              .mockResolvedValueOnce({
                done: false,
                value: new TextEncoder().encode(JSON.stringify({
                  response: ' world!',
                  done: true
                }) + '\n')
              })
              .mockResolvedValue({ done: true, value: undefined }),
            releaseLock: jest.fn()
          })
        }
      }

      mockFetch.mockResolvedValue(mockResponse as any)

      const responses: string[] = []
      for await (const chunk of client.sendMessage('llama2', 'Hello')) {
        responses.push(chunk.content)
        if (chunk.done) break
      }

      expect(responses).toEqual(['Hello', 'world!'])
      expect(mockFetch).toHaveBeenCalledWith(
        'http://localhost:11434/api/generate',
        expect.objectContaining({
          method: 'POST',
          body: expect.stringContaining('Hello')
        })
      )
    })

    it('should extract thinking content correctly', async () => {
      const thinkingResponse = '<thinking>Let me think about this...</thinking>The answer is 42.'

      const mockResponse = {
        ok: true,
        body: {
          getReader: () => ({
            read: jest.fn()
              .mockResolvedValueOnce({
                done: false,
                value: new TextEncoder().encode(JSON.stringify({
                  response: thinkingResponse,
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
      for await (const chunk of client.sendMessage('deepseek-r1', 'What is the answer?')) {
        responses.push({ content: chunk.content, thinking: chunk.thinking })
        if (chunk.done) break
      }

      expect(responses).toHaveLength(1)
      expect(responses[0].thinking).toBe('Let me think about this...')
      expect(responses[0].content).toBe('The answer is 42.')
    })

    it('should throw OllamaApiError for failed requests', async () => {
      mockFetch.mockResolvedValue({
        ok: false,
        status: 400,
        statusText: 'Bad Request'
      } as any)

      const generator = client.sendMessage('llama2', 'Hello')
      await expect(generator.next()).rejects.toThrow(OllamaApiError)
    })
  })

  describe('Error Handling', () => {
    it('should identify OllamaApiError correctly', () => {
      const apiError = new OllamaApiError('Test error', 'TEST_CODE', 400)
      const regularError = new Error('Regular error')

      expect(isOllamaApiError(apiError)).toBe(true)
      expect(isOllamaApiError(regularError)).toBe(false)
    })

    it('should extract error messages correctly', () => {
      const apiError = new OllamaApiError('API error message')
      const regularError = new Error('Regular error message')
      const unknownError = { message: 'Unknown' }

      expect(getErrorMessage(apiError)).toBe('API error message')
      expect(getErrorMessage(regularError)).toBe('Regular error message')
      expect(getErrorMessage(unknownError)).toBe('An unknown error occurred')
    })
  })

  describe('Model Detection', () => {
    it('should detect thinking models correctly', async () => {
      const mockModelsResponse = {
        models: [
          { name: 'deepseek-r1:latest', model: 'deepseek-r1:latest', size: 1000000, digest: 'abc', details: {} },
          { name: 'llama2:7b', model: 'llama2:7b', size: 1000000, digest: 'def', details: {} }
        ]
      }

      mockFetch.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(mockModelsResponse)
      } as any)

      const models = await client.getModels()

      const thinkingModel = models.find(m => m.name === 'deepseek-r1:latest')
      const regularModel = models.find(m => m.name === 'llama2:7b')

      expect(thinkingModel?.isThinking).toBe(true)
      expect(regularModel?.isThinking).toBe(false)
    })
  })
})
