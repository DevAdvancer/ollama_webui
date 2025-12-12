/**
 * Feature: ollama-frontend, Property 4: Markdown rendering completeness
 *
 * For any message containing valid markdown syntax, the rendered output should
 * contain properly formatted HTML elements with appropriate syntax highlighting,
 * semantic structure, and clickable links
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

describe('Markdown Rendering Tests', () => {
  const createMessage = (content: string, role: 'user' | 'assistant' = 'assistant'): Message => ({
    id: 'test-message',
    role,
    content,
    timestamp: new Date('2024-01-01T12:00:00Z'),
  })

  it('should render basic markdown elements correctly', () => {
    const markdownContent = `
# Heading 1
## Heading 2
### Heading 3

**Bold text** and *italic text*

- List item 1
- List item 2
- List item 3

1. Numbered item 1
2. Numbered item 2

> This is a blockquote

\`inline code\`

[Link text](https://example.com)
    `.trim()

    const message = createMessage(markdownContent)
    render(<MessageRenderer message={message} />)

    // Check headings
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Heading 1')
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('Heading 2')
    expect(screen.getByRole('heading', { level: 3 })).toHaveTextContent('Heading 3')

    // Check formatted text
    expect(screen.getByText('Bold text')).toBeInTheDocument()
    expect(screen.getByText('italic text')).toBeInTheDocument()

    // Check lists
    expect(screen.getByText('List item 1')).toBeInTheDocument()
    expect(screen.getByText('Numbered item 1')).toBeInTheDocument()

    // Check blockquote
    expect(screen.getByText('This is a blockquote')).toBeInTheDocument()

    // Check inline code
    expect(screen.getByText('inline code')).toBeInTheDocument()

    // Check link
    const link = screen.getByRole('link', { name: 'Link text' })
    expect(link).toHaveAttribute('href', 'https://example.com')
    expect(link).toHaveAttribute('target', '_blank')
    expect(link).toHaveAttribute('rel', 'noopener noreferrer')
  })

  it('should render code blocks with syntax highlighting', () => {
    const codeContent = `
Here's some JavaScript code:

\`\`\`javascript
function hello(name) {
  console.log(\`Hello, \${name}!\`);
  return true;
}
\`\`\`

And some Python:

\`\`\`python
def greet(name):
    print(f"Hello, {name}!")
    return True
\`\`\`
    `.trim()

    const message = createMessage(codeContent)
    render(<MessageRenderer message={message} />)

    // Check that code blocks are rendered
    expect(screen.getByText('javascript')).toBeInTheDocument()
    expect(screen.getByText('python')).toBeInTheDocument()

    // Check that code content is present
    expect(screen.getByText(/function hello/)).toBeInTheDocument()
    expect(screen.getByText(/def greet/)).toBeInTheDocument()
  })

  it('should render tables correctly', () => {
    const tableContent = `
| Name | Age | City |
|------|-----|------|
| John | 30  | NYC  |
| Jane | 25  | LA   |
    `.trim()

    const message = createMessage(tableContent)
    render(<MessageRenderer message={message} />)

    // Check table structure
    expect(screen.getByRole('table')).toBeInTheDocument()
    expect(screen.getByText('Name')).toBeInTheDocument()
    expect(screen.getByText('John')).toBeInTheDocument()
    expect(screen.getByText('Jane')).toBeInTheDocument()
  })

  it('should handle mixed markdown content', () => {
    const mixedContent = `
# API Documentation

This is a **comprehensive** guide to our *REST API*.

## Authentication

Use the following header:

\`\`\`http
Authorization: Bearer your-token-here
\`\`\`

## Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET    | /users   | List users  |
| POST   | /users   | Create user |

### Example Response

\`\`\`json
{
  "id": 1,
  "name": "John Doe",
  "email": "john@example.com"
}
\`\`\`

For more information, visit [our docs](https://docs.example.com).

> **Note**: This API is currently in beta.
    `.trim()

    const message = createMessage(mixedContent)
    render(<MessageRenderer message={message} />)

    // Check various elements are rendered
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('API Documentation')
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('Authentication')
    expect(screen.getByRole('table')).toBeInTheDocument()
    expect(screen.getByText('http')).toBeInTheDocument()
    expect(screen.getByText('json')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'our docs' })).toHaveAttribute('href', 'https://docs.example.com')
  })

  it('should handle thinking content separately', () => {
    const messageWithThinking = createMessage('Final answer here')
    messageWithThinking.thinking = `
Let me think about this step by step:

1. First, I need to understand the problem
2. Then, I'll analyze the requirements
3. Finally, I'll provide a solution

**Analysis**: This is a complex issue that requires careful consideration.
    `.trim()

    render(<MessageRenderer message={messageWithThinking} />)

    // Check that thinking content is rendered in a separate section
    expect(screen.getByText('💭 Thinking process')).toBeInTheDocument()
    expect(screen.getByText('Final answer here')).toBeInTheDocument()

    // The thinking content should be in a details element
    expect(screen.getByText(/Let me think about this/)).toBeInTheDocument()
    expect(screen.getByText('Analysis')).toBeInTheDocument()
  })

  it('should preserve user message formatting without markdown processing', () => {
    const userContent = `
# This should not be a heading
**This should not be bold**
\`This should not be code\`
    `.trim()

    const message = createMessage(userContent, 'user')
    render(<MessageRenderer message={message} />)

    // User messages should not process markdown
    expect(screen.queryByRole('heading')).not.toBeInTheDocument()

    // The raw text should be present
    expect(screen.getByText(/# This should not be a heading/)).toBeInTheDocument()
    expect(screen.getByText(/\*\*This should not be bold\*\*/)).toBeInTheDocument()
  })

  it('should handle empty and whitespace content gracefully', () => {
    const emptyMessage = createMessage('')
    const whitespaceMessage = createMessage('   \n\n   ')

    render(<MessageRenderer message={emptyMessage} />)
    render(<MessageRenderer message={whitespaceMessage} />)

    // Should not crash and should render the message structure
    expect(screen.getAllByText('Assistant')).toHaveLength(2)
  })

  it('should handle special characters and HTML entities', () => {
    const specialContent = `
Special characters: & < > " '

HTML entities should be escaped: <script>alert('xss')</script>

Math symbols: α β γ δ ∑ ∫ ∞

Emojis: 🚀 🎉 💻 🤖
    `.trim()

    const message = createMessage(specialContent)
    render(<MessageRenderer message={message} />)

    // Content should be rendered safely
    expect(screen.getByText(/Special characters/)).toBeInTheDocument()
    expect(screen.getByText(/Math symbols/)).toBeInTheDocument()
    expect(screen.getByText(/Emojis/)).toBeInTheDocument()

    // Script tags should not execute
    expect(screen.queryByText('alert')).toBeInTheDocument() // Text should be visible but not executed
  })
})
