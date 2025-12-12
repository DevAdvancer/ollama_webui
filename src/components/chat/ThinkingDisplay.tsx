'use client'

import { useState } from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { ChevronDown, ChevronRight, Brain, Copy } from 'lucide-react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import rehypeHighlight from 'rehype-highlight'
import { cn } from '@/lib/utils'

interface ThinkingDisplayProps {
  content: string
  isExpanded?: boolean
  onToggle?: () => void
  isStreaming?: boolean
  className?: string
}

export function ThinkingDisplay({
  content,
  isExpanded = false,
  onToggle,
  isStreaming = false,
  className
}: ThinkingDisplayProps) {
  const [internalExpanded, setInternalExpanded] = useState(isExpanded)
  const [copied, setCopied] = useState(false)

  const expanded = onToggle ? isExpanded : internalExpanded
  const handleToggle = onToggle || (() => setInternalExpanded(!internalExpanded))

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(content)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (error) {
      console.error('Failed to copy thinking content:', error)
    }
  }

  if (!content.trim()) {
    return null
  }

  return (
    <Card className={cn(
      'border-l-4 border-l-blue-500 bg-blue-50/50 dark:bg-blue-950/20 transition-all duration-200',
      isStreaming && 'animate-pulse',
      className
    )}>
      <div className="p-3">
        {/* Header */}
        <div className="flex items-center justify-between mb-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleToggle}
            className="flex items-center gap-2 text-blue-700 dark:text-blue-300 hover:text-blue-800 dark:hover:text-blue-200 p-0 h-auto font-medium"
          >
            <Brain className="w-4 h-4" />
            <span>Thinking process</span>
            {expanded ? (
              <ChevronDown className="w-4 h-4" />
            ) : (
              <ChevronRight className="w-4 h-4" />
            )}
            {isStreaming && (
              <div className="flex gap-1 ml-2">
                <div className="w-1 h-1 bg-blue-500 rounded-full animate-bounce" />
                <div className="w-1 h-1 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }} />
                <div className="w-1 h-1 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
              </div>
            )}
          </Button>

          {expanded && (
            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="sm"
                onClick={handleCopy}
                className="h-6 w-6 p-0 text-blue-600 hover:text-blue-700"
              >
                <Copy className="w-3 h-3" />
              </Button>
              {copied && (
                <span className="text-xs text-blue-600 ml-1">Copied!</span>
              )}
            </div>
          )}
        </div>

        {/* Content */}
        {expanded && (
          <div className="space-y-2">
            <div className="text-xs text-blue-600 dark:text-blue-400 font-medium">
              The model is reasoning through this step by step:
            </div>

            <div className="prose prose-sm dark:prose-invert max-w-none prose-blue">
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                rehypePlugins={[rehypeHighlight]}
                components={{
                  // Style thinking content differently
                  p: ({ children, ...props }: any) => (
                    <p className="text-sm text-blue-800 dark:text-blue-200 leading-relaxed" {...props}>
                      {children}
                    </p>
                  ),
                  ul: ({ children, ...props }: any) => (
                    <ul className="text-sm text-blue-800 dark:text-blue-200 space-y-1" {...props}>
                      {children}
                    </ul>
                  ),
                  ol: ({ children, ...props }: any) => (
                    <ol className="text-sm text-blue-800 dark:text-blue-200 space-y-1" {...props}>
                      {children}
                    </ol>
                  ),
                  li: ({ children, ...props }: any) => (
                    <li className="text-sm" {...props}>
                      {children}
                    </li>
                  ),
                  code: ({ className, children, ...props }: any) => {
                    const isInline = !className?.includes('language-')

                    if (isInline) {
                      return (
                        <code
                          className="bg-blue-100 dark:bg-blue-900/50 text-blue-900 dark:text-blue-100 px-1 py-0.5 rounded text-xs font-mono"
                          {...props}
                        >
                          {children}
                        </code>
                      )
                    }

                    return (
                      <code className={className} {...props}>
                        {children}
                      </code>
                    )
                  },
                  blockquote: ({ children, ...props }: any) => (
                    <blockquote
                      className="border-l-2 border-blue-300 dark:border-blue-600 pl-3 text-blue-700 dark:text-blue-300 italic"
                      {...props}
                    >
                      {children}
                    </blockquote>
                  ),
                  strong: ({ children, ...props }: any) => (
                    <strong className="font-semibold text-blue-900 dark:text-blue-100" {...props}>
                      {children}
                    </strong>
                  ),
                  em: ({ children, ...props }: any) => (
                    <em className="italic text-blue-800 dark:text-blue-200" {...props}>
                      {children}
                    </em>
                  )
                }}
              >
                {content}
              </ReactMarkdown>
            </div>

            {/* Streaming indicator */}
            {isStreaming && (
              <div className="flex items-center gap-2 text-xs text-blue-600 dark:text-blue-400 mt-2">
                <div className="flex gap-1">
                  <div className="w-1 h-1 bg-blue-500 rounded-full animate-pulse" />
                  <div className="w-1 h-1 bg-blue-500 rounded-full animate-pulse" style={{ animationDelay: '0.2s' }} />
                  <div className="w-1 h-1 bg-blue-500 rounded-full animate-pulse" style={{ animationDelay: '0.4s' }} />
                </div>
                <span>Still thinking...</span>
              </div>
            )}
          </div>
        )}

        {/* Collapsed preview */}
        {!expanded && content.length > 0 && (
          <div className="text-xs text-blue-600 dark:text-blue-400 truncate">
            {content.split('\n')[0].substring(0, 100)}
            {content.length > 100 && '...'}
          </div>
        )}
      </div>
    </Card>
  )
}
