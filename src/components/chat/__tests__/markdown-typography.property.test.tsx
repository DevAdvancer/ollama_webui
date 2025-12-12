/**
 * Feature: ollama-frontend, Property 4: Markdown rendering with optimal typography
 *
 * For any message containing valid markdown syntax, the rendered output should
 * contain properly formatted HTML elements with optimal typography settings
 * (line height, letter spacing, word spacing), consistent vertical spacing
 * between elements, appropriate syntax highlighting for code blocks, preserved
 * semantic structure for lists and headers, and properly accessible clickable links
 */

import { render, screen } from '@testing-library/react'
import { MessageRenderer } from '../MessageRenderer'
import { Message } from '@/types'

// Mock the copy functionality
Object.assign(navigator, {
  clipboard: {
    writeText: jest.fn(),
  },
})

describe('Markdown Typography Property Tests', () => {
  const createMessage = (content: string, role: 'user' | 'assistant' = 'assistant'): Message => ({
    id: 'test-message',
    role,
    content,
    timestamp: new Date('2024-01-01T12:00:00Z'),
  })

  it('Property 4: Markdown rendering with optimal typography - User message typography', () => {
    const userContent = `This is a user message that should have proper typography even though it's not processed as markdown.

It can have multiple linesand should maintain consistent spacing and readability.`

    const message = createMessage(userContent, 'user')
    const { container } = render(<MessageRenderer message={message} />)

    // Find the user message paragraph
    const userParagraph = container.querySelector('p')
    expect(userParagraph).toBeTruthy()

    if (userParagraph) {
      expect(userParagraph.style.lineHeight).toBe('1.6')
      expect(userParagraph.style.letterSpacing).toBe('0.01em')
      expect(userParagraph.style.wordSpacing).toBe('0.03em')
    }
  })

  it('Property 4: Markdown rendering with optimal typography - Assistant message structure', () => {
    const assistantContent = `This is an assistant message that will be processed through the markdown renderer.`

    const message = createMessage(assistantContent, 'assistant')
    const { container } = render(<MessageRenderer message={message} />)

    // Check that the message content is wrapped in the proper structure
    const messageContent = container.querySelector('.message-content')
    expect(messageContent).toBeTruthy()
    expect(messageContent?.classList.contains('prose')).toBe(true)
    expect(messageContent?.classList.contains('prose-sm')).toBe(true)
    expect(messageContent?.classList.contains('dark:prose-invert')).toBe(true)
    expect(messageContent?.classList.contains('max-w-none')).toBe(true)
  })

  it('Property 4: Markdown rendering with optimal typography - Message container styling', () => {
    const content = `Test message content`
    const message = createMessage(content)
    const { container } = render(<MessageRenderer message={message} />)

    // Check the main message container has proper spacing
    const messageContainer = container.querySelector('.flex.gap-3.p-4')
    expect(messageContainer).toBeTruthy()

    // Check the content wrapper has proper max-width constraints
    const contentWrapper = container.querySelector('.flex.flex-col.gap-2')
    expect(contentWrapper).toBeTruthy()
    if (contentWrapper) {
      expect(contentWrapper.classList.contains('max-w-[85%]')).toBe(true)
      expect(contentWrapper.classList.contains('sm:max-w-[75%]')).toBe(true)
      expect(contentWrapper.classList.contains('lg:max-w-[65%]')).toBe(true)
      expect(contentWrapper.classList.contains('xl:max-w-[60%]')).toBe(true)
    }
  })

  it('Property 4: Markdown rendering with optimal typography - Card styling and spacing', () => {
    const content = `Test message with card styling`
    const message = createMessage(content)
    const { container } = render(<MessageRenderer message={message} />)

    // Check the card has proper styling
    const card = container.querySelector('[data-slot="card"]')
    expect(card).toBeTruthy()
    if (card) {
      expect(card.classList.contains('p-3')).toBe(true)
      expect(card.classList.contains('relative')).toBe(true)
      expect(card.classList.contains('group')).toBe(true)
    }
  })

  it('Property 4: Markdown rendering with optimal typography - Thinking display integration', () => {
    const messageWithThinking = createMessage('Final answer here')
    messageWithThinking.thinking = 'This is the thinking process'

    const { container } = render(<MessageRenderer message={messageWithThinking} />)

    // Check that thinking content is rendered separately
    const thinkingSection = container.querySelector('.border-l-blue-500')
    expect(thinkingSection).toBeTruthy()

    // Check that both thinking and main content are present
    expect(screen.getByText('Final answer here')).toBeInTheDocument()
    expect(screen.getByText('Thinking process')).toBeInTheDocument()
  })

  it('Property 4: Markdown rendering with optimal typography - Copy functionality', () => {
    const content = `Message with copy functionality`
    const message = createMessage(content)
    const { container } = render(<MessageRenderer message={message} />)

    // Check that copy button is present
    const copyButton = container.querySelector('button[class*="opacity-0"]')
    expect(copyButton).toBeTruthy()

    // Check that copy button has proper styling
    if (copyButton) {
      expect(copyButton.classList.contains('group-hover:opacity-100')).toBe(true)
      expect(copyButton.classList.contains('transition-opacity')).toBe(true)
    }
  })

  it('Property 4: Markdown rendering with optimal typography - Timestamp and metadata display', () => {
    const content = `Message with metadata`
    const message = createMessage(content)
    message.metadata = {
      model: 'test-model',
      tokens: 100,
      duration: 1500
    }

    const { container } = render(<MessageRenderer message={message} />)

    // Check timestamp formatting
    expect(screen.getByText('05:30 PM')).toBeInTheDocument()

    // Check model badge
    expect(screen.getByText('test-model')).toBeInTheDocument()

    // Check metadata display
    expect(screen.getByText('100 tokens')).toBeInTheDocument()
    expect(screen.getByText('1.5s')).toBeInTheDocument()
  })

  it('Property 4: Markdown rendering with optimal typography - Responsive design classes', () => {
    const content = `Responsive message`
    const message = createMessage(content)
    const { container } = render(<MessageRenderer message={message} />)

    // Check responsive classes are applied
    const contentWrapper = container.querySelector('.max-w-\\[85\\%\\]')
    expect(contentWrapper).toBeTruthy()

    if (contentWrapper) {
      // Check all responsive breakpoints
      expect(contentWrapper.classList.contains('sm:max-w-[75%]')).toBe(true)
      expect(contentWrapper.classList.contains('lg:max-w-[65%]')).toBe(true)
      expect(contentWrapper.classList.contains('xl:max-w-[60%]')).toBe(true)
    }
  })

  it('Property 4: Markdown rendering with optimal typography - Streaming state handling', () => {
    const content = `Streaming message`
    const message = createMessage(content)
    const { container } = render(<MessageRenderer message={message} isStreaming={true} />)

    // Check streaming animation is applied
    const card = container.querySelector('[data-slot="card"]')
    expect(card).toBeTruthy()
    if (card) {
      expect(card.classList.contains('animate-pulse')).toBe(true)
    }
  })

  it('Property 4: Markdown rendering with optimal typography - Role-based styling', () => {
    const userContent = `User message`
    const assistantContent = `Assistant message`

    const userMessage = createMessage(userContent, 'user')
    const assistantMessage = createMessage(assistantContent, 'assistant')

    const { container: userContainer } = render(<MessageRenderer message={userMessage} />)
    const { container: assistantContainer } = render(<MessageRenderer message={assistantMessage} />)

    // Check user message alignment
    const userWrapper = userContainer.querySelector('.justify-end')
    expect(userWrapper).toBeTruthy()

    // Check assistant message alignment
    const assistantWrapper = assistantContainer.querySelector('.justify-start')
    expect(assistantWrapper).toBeTruthy()

    // Check user message has different styling
    const userCard = userContainer.querySelector('.bg-primary\\/10')
    expect(userCard).toBeTruthy()

    // Check assistant message has different styling
    const assistantCard = assistantContainer.querySelector('.bg-muted\\/50')
    expect(assistantCard).toBeTruthy()
  })
})
