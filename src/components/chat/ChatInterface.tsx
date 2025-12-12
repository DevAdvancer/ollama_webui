'use client'

import { Message } from '@/types'
import { MessageRenderer } from './MessageRenderer'
import { ScrollArea } from '@/components/ui/scroll-area'
import { useEffect, useRef } from 'react'
import { cn } from '@/lib/utils'

interface ChatInterfaceProps {
  messages: Message[]
  isLoading?: boolean
  streamingContent?: string
  className?: string
}

export function ChatInterface({
  messages,
  isLoading = false,
  streamingContent = '',
  className
}: ChatInterfaceProps) {
  const scrollAreaRef = useRef<HTMLDivElement>(null)
  const bottomRef = useRef<HTMLDivElement>(null)

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    if (bottomRef.current) {
      bottomRef.current.scrollIntoView({ behavior: 'instant', block: 'end' })
    }
  }, [messages, streamingContent])

  // Create a temporary streaming message if content is being streamed
  const displayMessages = [...messages]
  if (streamingContent && messages.length > 0) {
    const lastMessage = messages[messages.length - 1]
    if (lastMessage.role === 'assistant') {
      // Update the last assistant message with streaming content
      displayMessages[displayMessages.length - 1] = {
        ...lastMessage,
        content: streamingContent
      }
    } else {
      // Add a new streaming message
      displayMessages.push({
        id: 'streaming',
        role: 'assistant',
        content: streamingContent,
        timestamp: new Date()
      })
    }
  }

  if (messages.length === 0 && !streamingContent) {
    return (
      <div className={cn(
        'flex-1 flex items-center justify-center p-8',
        className
      )}>
        <div className="text-center space-y-4 max-w-md">
          <div className="w-16 h-16 mx-auto rounded-full bg-primary/10 flex items-center justify-center">
            <svg
              className="w-8 h-8 text-primary"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
              />
            </svg>
          </div>
          <div>
            <h3 className="text-lg font-semibold">Start a conversation</h3>
            <p className="text-muted-foreground">
              Send a message to begin chatting with the AI assistant.
            </p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <ScrollArea
      ref={scrollAreaRef}
      className={cn('flex-1 w-full', className)}
    >
      <div className="space-y-0">
        {displayMessages.map((message, index) => (
          <MessageRenderer
            key={message.id}
            message={message}
            isStreaming={message.id === 'streaming' || (isLoading && index === displayMessages.length - 1)}
          />
        ))}

        {/* Loading indicator for new messages */}
        {isLoading && !streamingContent && (
          <div className="flex gap-3 p-4">
            <div className="flex-shrink-0">
              <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                <svg
                  className="w-4 h-4 text-primary animate-spin"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                  />
                </svg>
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <div className="text-xs text-muted-foreground">Assistant is thinking...</div>
              <div className="flex gap-1">
                <div className="w-2 h-2 bg-primary/60 rounded-full animate-bounce" />
                <div className="w-2 h-2 bg-primary/60 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }} />
                <div className="w-2 h-2 bg-primary/60 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
              </div>
            </div>
          </div>
        )}

        {/* Scroll anchor */}
        <div ref={bottomRef} className="h-1" />
      </div>
    </ScrollArea>
  )
}
