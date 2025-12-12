/**
 * Feature: ollama-frontend, Property 4: Markdown rendering completeness
 *
 * Basic tests for MessageRenderer component functionality
 */

import { render, screen } from '@testing-library/react'
import { MessageRenderer } from '../MessageRenderer'
import { Message } from '@/types'

// Mock react-markdown to avoid ES module issues in Jest
jest.mock('react-markdown', () => {
  return function MockReactMarkdown({ children }: { children: string }) {
    return <div data-testid="markdown-content">{children}</div>
  }
})

// Mock the copy functionality
Object.assign(navigator, {
  clipboard: {
    writeText: jest.fn(),
  },
})

describe('MessageRenderer Component Tests', () => {
  const createMessage = (content: string, role: 'user' | 'assistant' = 'assistant'): Message => ({
    id: 'test-message',
    role,
    content,
    timestamp: new Date('2024-01-01T12:00:00Z'),
  })

  it('should render assistant messages with markdown processing', () => {
    const message = createMessage('Hello **world**!')
    render(<MessageRenderer message={message} />)

    expect(screen.getByText('Assistant')).toBeInTheDocument()
    expect(screen.getByTestId('markdown-content')).toHaveTextContent('Hello **world**!')
  })

  it('should render user messages without markdown processing', () => {
    const message = createMessage('Hello **world**!', 'user')
    render(<MessageRenderer message={message} />)

    expect(screen.getByText('You')).toBeInTheDocument()
    expect(screen.getByText('Hello **world**!')).toBeInTheDocument()
  })

  it('should display thinking content when present', () => {
    const message = createMessage('Final answer')
    message.thinking = 'Let me think about this...'

    render(<MessageRenderer message={message} />)

    expect(screen.getByText('💭 Thinking process')).toBeInTheDocument()
    expect(screen.getByText('Final answer')).toBeInTheDocument()
  })

  it('should show streaming indicator when isStreaming is true', () => {
    const message = createMessage('Streaming content...')
    render(<MessageRenderer message={message} isStreaming={true} />)

    const messageCard = screen.getByText('Streaming content...').closest('.group')
    expect(messageCard).toHaveClass('animate-pulse')
  })

  it('should display message metadata when available', () => {
    const message = createMessage('Test message')
    message.metadata = {
      model: 'llama2:7b',
      tokens: 150,
      duration: 2500
    }

    render(<MessageRenderer message={message} />)

    expect(screen.getByText('llama2:7b')).toBeInTheDocument()
    expect(screen.getByText('150 tokens')).toBeInTheDocument()
    expect(screen.getByText('2.5s')).toBeInTheDocument()
  })

  it('should format timestamps correctly', () => {
    const message = createMessage('Test message')
    render(<MessageRenderer message={message} />)

    // Should display time in 12-hour format
    expect(screen.getByText('12:00 PM')).toBeInTheDocument()
  })

  it('should handle empty content gracefully', () => {
    const message = createMessage('')
    render(<MessageRenderer message={message} />)

    expect(screen.getByText('Assistant')).toBeInTheDocument()
    // Should not crash with empty content
  })

  it('should apply correct styling for user vs assistant messages', () => {
    const assistantMessage = createMessage('Assistant message')
    const userMessage = createMessage('User message', 'user')

    const { rerender } = render(<MessageRenderer message={assistantMessage} />)

    // Assistant message should be left-aligned
    expect(screen.getByText('Assistant message').closest('.flex')).toHaveClass('justify-start')

    rerender(<MessageRenderer message={userMessage} />)

    // User message should be right-aligned
    expect(screen.getByText('User message').closest('.flex')).toHaveClass('justify-end')
  })

  it('should show copy button on hover', () => {
    const message = createMessage('Test message')
    render(<MessageRenderer message={message} />)

    // Copy button should be present but initially hidden
    const copyButtons = screen.getAllByRole('button')
    expect(copyButtons.length).toBeGreaterThan(0)
  })
})
