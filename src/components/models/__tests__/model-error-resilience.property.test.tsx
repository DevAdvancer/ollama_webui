/**
 * Feature: ollama-frontend, Property 12: Model selection error resilience
 */

import { render, screen } from '@testing-library/react'
import { ModelSelector } from '../ModelSelector'
import { Model } from '@/types'
import { clearStorage, saveSelectedModel } from '@/lib/storage'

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

describe('Model Selection Error Resilience Property Tests', () => {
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
      name: 'broken-model',
      displayName: 'Broken Model',
      size: '7B',
      isThinking: false,
      status: 'error',
      capabilities: []
    }
  ]

  it('Property 12: Storage failure handling', () => {
    // Mock storage failure
    const originalSetItem = localStorage.setItem
    localStorage.setItem = jest.fn(() => {
      throw new Error('Storage quota exceeded')
    })

    // Test that storage failure is handled gracefully
    const result = saveSelectedModel('test-model')
    expect(result).toBe(false) // Should return false on failure

    // Restore original setItem
    localStorage.setItem = originalSetItem
  })

  it('Property 12: Component handles missing models gracefully', () => {
    const onModelSelect = jest.fn()

    render(
      <ModelSelector
        models={mockModels}
        selectedModel="nonexistent-model"
        onModelSelect={onModelSelect}
      />
    )

    // Should show "Select Model" when selected model doesn't exist
    expect(screen.getByText('Select Model')).toBeInTheDocument()
  })

  it('Property 12: Loading state prevents interaction', () => {
    const onModelSelect = jest.fn()

    render(
      <ModelSelector
        models={mockModels}
        selectedModel="llama2"
        onModelSelect={onModelSelect}
        isLoading={true}
      />
    )

    // Button should be disabled during loading
    const trigger = screen.getByRole('button')
    expect(trigger).toBeDisabled()
  })

  it('Property 12: Error status models are displayed correctly', () => {
    const onModelSelect = jest.fn()

    render(
      <ModelSelector
        models={mockModels}
        selectedModel="broken-model"
        onModelSelect={onModelSelect}
      />
    )

    // Should display the broken model
    expect(screen.getByText('Broken Model')).toBeInTheDocument()

    // Should show error status indicator
    const errorIndicator = document.querySelector('.bg-red-500')
    expect(errorIndicator).toBeInTheDocument()
  })

  it('Property 12: Empty models array handled gracefully', () => {
    const onModelSelect = jest.fn()

    render(
      <ModelSelector
        models={[]}
        selectedModel=""
        onModelSelect={onModelSelect}
      />
    )

    // Should show fallback UI
    expect(screen.getByText('Select Model')).toBeInTheDocument()
  })
})
