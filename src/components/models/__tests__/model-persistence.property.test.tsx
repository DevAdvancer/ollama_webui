/**
 * Feature: ollama-frontend, Property 3: Model selection with persistence
 */

import { render, screen } from '@testing-library/react'
import { ModelSelector } from '../ModelSelector'
import { Model } from '@/types'
import { saveSelectedModel, getSelectedModel, clearStorage, getSelectedModelWithFallback } from '@/lib/storage'

// Mock localStorage
const mockStorage: { [key: string]: string } = {}

beforeEach(() => {
  Object.keys(mockStorage).forEach(key => delete mockStorage[key])
  Object.defineProperty(window, 'localStorage', {
    value: {
      getItem: jest.fn((key: string) => mockStorage[key] || null),
      setItem: jest.fn((key: string, value: string) => {
        mockStorage[key] = value
      }),
      removeItem: jest.fn((key: string) => {
        delete mockStorage[key]
      }),
      clear: jest.fn(() => {
        Object.keys(mockStorage).forEach(key => delete mockStorage[key])
      }),
    },
    writable: true,
  })
})

afterEach(() => {
  clearStorage()
})

describe('Model Selection Persistence Property Tests', () => {
  const mockModels: Model[] = [
    {
      name: 'llama2',
      displayName: 'Llama 2',
      size: '7B',
      isThinking: false,
      status: 'available',
      capabilities: []
    },
    {
      name: 'codellama',
      displayName: 'Code Llama',
      size: '13B',
      isThinking: false,
      status: 'available',
      capabilities: ['coding']
    }
  ]

  it('Property 3: Storage operations work correctly', () => {
    const testModel = 'test-model'
    const saved = saveSelectedModel(testModel)
    expect(saved).toBe(true)

    const retrieved = getSelectedModel()
    expect(retrieved).toBe(testModel)
  })

  it('Property 3: UI displays selected model correctly', () => {
    const onModelSelect = jest.fn()

    render(
      <ModelSelector
        models={mockModels}
        selectedModel="llama2"
        onModelSelect={onModelSelect}
      />
    )

    expect(screen.getByText('Llama 2')).toBeInTheDocument()
  })

  it('Property 3: Fallback logic works correctly', () => {
    const availableModels = ['llama2', 'codellama']

    clearStorage()
    const fallback1 = getSelectedModelWithFallback(availableModels)
    expect(fallback1).toBe('llama2')

    saveSelectedModel('codellama')
    const fallback2 = getSelectedModelWithFallback(availableModels)
    expect(fallback2).toBe('codellama')
  })
})
