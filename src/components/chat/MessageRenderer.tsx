'use client'

import { Message } from '@/types'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import remarkBreaks from 'remark-breaks'
import rehypeHighlight from 'rehype-highlight'
import rehypeRaw from 'rehype-raw'
import { Copy, User, Bot, Check } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ThinkingDisplay } from './ThinkingDisplay'
import { useState } from 'react'
import { cn } from '@/lib/utils'

interface MessageRendererProps {
  message: Message
  isStreaming?: boolean
  className?: string
}

export function MessageRenderer({ message, isStreaming = false, className }: MessageRendererProps) {
  const [copied, setCopied] = useState(false)

  const isUser = message.role === 'user'

  const handleCopy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (error) {
      console.error('Failed to copy text:', error)
    }
  }

  const formatTimestamp = (timestamp: Date) => {
    return new Intl.DateTimeFormat('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    }).format(timestamp)
  }

  return (
    <div className={cn(
      'flex gap-3 p-4',
      isUser ? 'justify-end' : 'justify-start',
      className
    )}>
      {!isUser && (
        <div className="flex-shrink-0">
          <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
            <Bot className="w-4 h-4 text-primary" />
          </div>
        </div>
      )}

      <div className={cn(
        'flex flex-col gap-2 max-w-[85%] sm:max-w-[75%] lg:max-w-[65%] xl:max-w-[60%]',
        isUser ? 'items-end' : 'items-start'
      )}>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          {isUser && <User className="w-3 h-3" />}
          <span>{isUser ? 'You' : 'Assistant'}</span>
          <span>•</span>
          <span>{formatTimestamp(message.timestamp)}</span>
          {message.metadata?.model && (
            <>
              <span>•</span>
              <Badge variant="outline" className="text-xs">
                {message.metadata.model}
              </Badge>
            </>
          )}
        </div>

        <Card className={cn(
          'p-3',
          isUser
            ? 'bg-primary/10 border-primary/20 text-foreground'
            : 'bg-muted/50',
          isStreaming && 'animate-pulse'
        )}>
          {/* Thinking section for assistant messages */}
          {!isUser && message.thinking && (
            <ThinkingDisplay
              content={message.thinking}
              isStreaming={isStreaming}
              isExpanded={false}
              className="mb-4"
            />
          )}

          {/* Main message content */}
          <div className="prose prose-sm dark:prose-invert max-w-none">
            {isUser ? (
              <p
                className="whitespace-pre-wrap break-words m-0 text-foreground"
                style={{
                  lineHeight: '1.6',
                  letterSpacing: '0.01em',
                  wordSpacing: '0.03em'
                }}
              >
                {message.content}
              </p>
            ) : (
              <div className="message-content prose prose-sm dark:prose-invert max-w-none">
                <ReactMarkdown
                  remarkPlugins={[remarkGfm, remarkBreaks]}
                  rehypePlugins={[rehypeHighlight, rehypeRaw]}
                  components={{
                    p: ({ children, ...props }: any) => (
                      <p
                        {...props}
                        className="mb-5 last:mb-0 leading-relaxed"
                      >
                        {children}
                      </p>
                    ),
                    h1: ({ children, ...props }: any) => (
                      <h1
                        {...props}
                        className="text-xl font-semibold mb-4 mt-8 first:mt-0 leading-snug"
                      >
                        {children}
                      </h1>
                    ),
                    h2: ({ children, ...props }: any) => (
                      <h2
                        {...props}
                        className="text-lg font-semibold mb-3 mt-6 first:mt-0 leading-snug"
                      >
                        {children}
                   </h2>
    ),
                    h3: ({ children, ...props }: any) => (
                      <h3
                        {...props}
                        className="text-base font-semibold mb-3 mt-5 first:mt-0 leading-snug"
                      >
                        {children}
                      </h3>
                    ),
                    ul: ({ children, ...props }: any) => (
                      <ul
                        {...props}
                        className="list-disc pl-6 mb-5 space-y-2"
                      >
                        {children}
                      </ul>
                    ),
                    ol: ({ children, ...props }: any) => (
                      <ol
                        {...props}
                        className="list-decimal pl-6 mb-5 space-y-2"
                      >
                        {children}
                      </ol>
                    ),
                    li: ({ children, ...props }: any) => (
                      <li
                        {...props}
                        className="leading-relaxed"
                      >
                        {children}
                      </li>
                    ),
                    blockquote: ({ children, ...props }: any) => (
                      <blockquote
                        {...props}
                        className="border-l-4 border-muted-foreground/20 pl-5 my-6 italic text-muted-foreground leading-relaxed"
                      >
                        {children}
                      </blockquote>
                    ),
                    code: ({ className, children, ...props }: any) => {
                      const match = /language-(\w+)/.exec(className || '')
                      const language = match ? match[1] : ''
                      const isInline = !className?.includes('language-')

                      if (!isInline && language) {
                        return (
                          <div className="relative my-6">
                            <div className="flex items-center justify-between bg-muted px-4 py-2 rounded-t border-b">
                              <span className="text-xs font-medium text-muted-foreground">
                                {language}
                              </span>
                              <Button
                                variant="ghost"
                                size="sm"
                                className="h-6 w-6 p-0"
                                onClick={() => handleCopy(String(children))}
                              >
                                <Copy className="w-3 h-3" />
                              </Button>
                            </div>
                            <pre
                              className="rounded-t-none overflow-x-auto p-4 leading-normal tabular-nums"
                            >
                              <code className={className} {...props}>
                                {children}
                              </code>
                            </pre>
                          </div>
                        )
                      }

                      return (
                        <code
                          className="bg-muted px-2 py-1 rounded text-sm font-mono"
                          {...props}
                        >
                          {children}
                        </code>
                      )
                    },
                    pre: ({ children, ...props }: any) => (
                      <pre
                        {...props}
                        className="bg-muted p-4 rounded overflow-x-auto text-sm my-5 leading-normal tabular-nums"
                      >
                        {children}
                      </pre>
                    ),
                    a: ({ href, children, ...props }: any) => (
                      <a
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-primary hover:underline hover:text-primary/80 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:ring-offset-2 rounded-sm"
                        {...props}
                      >
                        {children}
                      </a>
                    ),
                    table: ({ children, ...props }: any) => (
                      <div className="overflow-x-auto my-6">
                        <table
                          {...props}
                          className="min-w-full border-collapse border border-border"
                        >
                          {children}
                        </table>
                      </div>
                    ),
                    th: ({ children, ...props }: any) => (
                      <th
                        {...props}
                        className="border border-border px-4 py-3 bg-muted font-semibold text-left leading-snug"
                      >
                        {children}
                      </th>
                    ),
                    td: ({ children, ...props }: any) => (
                      <td
                        {...props}
                        className="border border-border px-4 py-3 leading-normal"
                      >
                        {children}
                      </td>
                    )
                  }}
                >
                  {message.content}
                </ReactMarkdown>
              </div>
            )}
          </div>

        </Card>

        {(!isUser || message.metadata) && (
          <div className="flex items-center gap-2 mt-1 px-1">
            {message.metadata && (
              <div className="flex gap-2 text-xs text-muted-foreground items-center">
                {message.metadata.tokens && (
                  <span>{message.metadata.tokens} tokens</span>
                )}
                {message.metadata.duration && (
                  <>
                    <span>•</span>
                    <span>{(message.metadata.duration / 1000).toFixed(1)}s</span>
                  </>
                )}
              </div>
            )}

            {!isUser && (
              <Button
                variant="ghost"
                size="icon"
                className="h-4 w-4 text-muted-foreground hover:text-foreground"
                onClick={() => handleCopy(message.content)}
              >
                {copied ? (
                  <Check className="w-3 h-3" />
                ) : (
                  <Copy className="w-3 h-3" />
                )}
              </Button>
            )}
          </div>
        )}
      </div>

      {isUser && (
        <div className="flex-shrink-0">
          <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
            <User className="w-4 h-4 text-primary" />
          </div>
        </div>
      )}
    </div>
  )
}
