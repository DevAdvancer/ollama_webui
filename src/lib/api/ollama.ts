import { Model, OllamaModelResponse, OllamaChatResponse, ApiError } from '@/types'

const DEFAULT_API_URL = process.env.NEXT_PUBLIC_OLLAMA_API_URL || 'http://localhost:11434'

export class OllamaApiError extends Error {
  constructor(
    message: string,
    public code?: string,
    public status?: number
  ) {
    super(message)
    this.name = 'OllamaApiError'
  }
}

/**
 * Ollama API client with streaming support and error handling
 */
export class OllamaClient {
  private baseUrl: string
  private abortController: AbortController | null = null

  constructor(baseUrl: string = DEFAULT_API_URL) {
    this.baseUrl = baseUrl.replace(/\/$/, '') // Remove trailing slash
  }

  /**
   * Check if Ollama API is available
   */
  async checkHealth(): Promise<boolean> {
    try {
      const response = await fetch(`${this.baseUrl}/api/tags`, {
        method: 'GET',
        signal: AbortSignal.timeout(5000), // 5 second timeout
      })
      return response.ok
    } catch (error) {
      console.warn('Ollama health check failed:', error)
      return false
    }
  }

  /**
   * Get list of available models
   */
  async getModels(): Promise<Model[]> {
    try {
      const response = await fetch(`${this.baseUrl}/api/tags`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
        signal: AbortSignal.timeout(10000), // 10 second timeout
      })

      if (!response.ok) {
        throw new OllamaApiError(
          `Failed to fetch models: ${response.statusText}`,
          'FETCH_MODELS_ERROR',
          response.status
        )
      }

      const data: OllamaModelResponse = await response.json()

      return data.models.map(model => ({
        name: model.name,
        displayName: model.name.split(':')[0], // Remove tag if present
        size: this.formatModelSize(model.size),
        isThinking: this.isThinkingModel(model.name),
        status: 'available' as const,
        capabilities: this.getModelCapabilities(model.name),
      }))
    } catch (error) {
      if (error instanceof OllamaApiError) {
        throw error
      }
      throw new OllamaApiError(
        `Network error while fetching models: ${error instanceof Error ? error.message : 'Unknown error'}`,
        'NETWORK_ERROR'
      )
    }
  }

  /**
   * Send a chat message with streaming response
   */
  async *sendMessage(
    model: string,
    message: string,
    options?: {
      temperature?: number
      maxTokens?: number
      systemPrompt?: string
    }
  ): AsyncGenerator<{ content: string; thinking?: string; done: boolean }> {
    // Cancel any existing request
    if (this.abortController) {
      this.abortController.abort()
    }

    this.abortController = new AbortController()

    try {
      const requestBody = {
        model,
        prompt: message,
        stream: true,
        options: {
          temperature: options?.temperature || 0.7,
          num_predict: options?.maxTokens || -1,
        },
        system: options?.systemPrompt,
      }

      const response = await fetch(`${this.baseUrl}/api/generate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
        signal: this.abortController.signal,
      })

      if (!response.ok) {
        throw new OllamaApiError(
          `Chat request failed: ${response.statusText}`,
          'CHAT_REQUEST_ERROR',
          response.status
        )
      }

      if (!response.body) {
        throw new OllamaApiError(
          'No response body received',
          'NO_RESPONSE_BODY'
        )
      }

      const reader = response.body.getReader()
      const decoder = new TextDecoder()
      let buffer = ''

      try {
        while (true) {
          const { done, value } = await reader.read()

          if (done) break

          buffer += decoder.decode(value, { stream: true })
          const lines = buffer.split('\n')
          buffer = lines.pop() || '' // Keep incomplete line in buffer

          for (const line of lines) {
            if (line.trim()) {
              try {
                const data: OllamaChatResponse = JSON.parse(line)

                // Handle thinking models (detect <thinking> tags)
                const content = data.response || ''
                const thinking = this.extractThinking(content)
                const cleanContent = this.removeThinking(content)

                yield {
                  content: cleanContent,
                  thinking,
                  done: data.done || false,
                }

                if (data.done) {
                  return
                }
              } catch (parseError) {
                console.warn('Failed to parse streaming response:', parseError)
                // Continue processing other lines
              }
            }
          }
        }
      } finally {
        reader.releaseLock()
      }
    } catch (error) {
      if (error instanceof OllamaApiError) {
        throw error
      }

      if (error instanceof Error && error.name === 'AbortError') {
        throw new OllamaApiError('Request was cancelled', 'REQUEST_CANCELLED')
      }

      throw new OllamaApiError(
        `Streaming error: ${error instanceof Error ? error.message : 'Unknown error'}`,
        'STREAMING_ERROR'
      )
    } finally {
      this.abortController = null
    }
  }

  /**
   * Cancel any ongoing request
   */
  cancelRequest(): void {
    if (this.abortController) {
      this.abortController.abort()
      this.abortController = null
    }
  }

  /**
   * Format model size for display
   */
  private formatModelSize(sizeBytes: number): string {
    const units = ['B', 'KB', 'MB', 'GB', 'TB']
    let size = sizeBytes
    let unitIndex = 0

    while (size >= 1024 && unitIndex < units.length - 1) {
      size /= 1024
      unitIndex++
    }

    return `${size.toFixed(1)} ${units[unitIndex]}`
  }

  /**
   * Detect if a model supports thinking (reasoning) mode
   */
  private isThinkingModel(modelName: string): boolean {
    const thinkingModels = [
      'qwen2.5-coder',
      'deepseek-r1',
      'marco-o1',
      'o1-preview',
      'o1-mini'
    ]

    return thinkingModels.some(thinking =>
      modelName.toLowerCase().includes(thinking.toLowerCase())
    )
  }

  /**
   * Get model capabilities based on model name
   */
  private getModelCapabilities(modelName: string): string[] {
    const capabilities: string[] = ['chat']

    if (this.isThinkingModel(modelName)) {
      capabilities.push('thinking')
    }

    if (modelName.includes('coder') || modelName.includes('code')) {
      capabilities.push('coding')
    }

    if (modelName.includes('vision') || modelName.includes('llava')) {
      capabilities.push('vision')
    }

    return capabilities
  }

  /**
   * Extract thinking content from response
   */
  private extractThinking(content: string): string | undefined {
    const thinkingMatch = content.match(/<thinking>([\s\S]*?)<\/thinking>/)
    return thinkingMatch ? thinkingMatch[1].trim() : undefined
  }

  /**
   * Remove thinking tags from content
   */
  private removeThinking(content: string): string {
    return content.replace(/<thinking>[\s\S]*?<\/thinking>/g, '')
  }
}

// Export a default instance
export const ollamaClient = new OllamaClient()

// Utility functions for error handling
export function isOllamaApiError(error: unknown): error is OllamaApiError {
  return error instanceof OllamaApiError
}

export function getErrorMessage(error: unknown): string {
  if (isOllamaApiError(error)) {
    return error.message
  }

  if (error instanceof Error) {
    return error.message
  }

  return 'An unknown error occurred'
}
