'use client'

import { useState, useRef, useCallback, KeyboardEvent } from 'react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Send, Square, Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'

interface MessageInputProps {
  onSendMessage: (message: string) => void
  onCancelStream?: () => void
  isStreaming?: boolean
  disabled?: boolean
  placeholder?: string
  maxLength?: number
  className?: string
}

export function MessageInput({
  onSendMessage,
  onCancelStream,
  isStreaming = false,
  disabled = false,
  placeholder = "Type your message...",
  maxLength = 4000,
  className
}: MessageInputProps) {
  const [message, setMessage] = useState('')
  const [isComposing, setIsComposing] = useState(false)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  // Validate message content
  const isValidMessage = useCallback((text: string) => {
    return text.trim().length > 0 && text.length <= maxLength
  }, [maxLength])

  // Handle message submission
  const handleSubmit = useCallback(() => {
    if (!isValidMessage(message) || disabled || isStreaming) {
      return
    }

    const trimmedMessage = message.trim()
    onSendMessage(trimmedMessage)
    setMessage('')

    // Focus back to textarea after sending
    setTimeout(() => {
      textareaRef.current?.focus()
    }, 0)
  }, [message, isValidMessage, disabled, isStreaming, onSendMessage])

  // Handle cancel streaming
  const handleCancel = useCallback(() => {
    if (onCancelStream) {
      onCancelStream()
    }
  }, [onCancelStream])

  // Handle keyboard events
  const handleKeyDown = useCallback((event: KeyboardEvent<HTMLTextAreaElement>) => {
    // Don't handle events during IME composition
    if (isComposing) return

    if (event.key === 'Enter') {
      if (event.shiftKey) {
        // Shift + Enter: new line (default behavior)
        return
      } else {
        // Enter: send message
        event.preventDefault()
        handleSubmit()
      }
    }

    if (event.key === 'Escape' && isStreaming) {
      // Escape: cancel streaming
      event.preventDefault()
      handleCancel()
    }
  }, [isComposing, handleSubmit, handleCancel, isStreaming])

  // Handle input change with validation
  const handleInputChange = useCallback((value: string) => {
    // Prevent input beyond max length
    if (value.length <= maxLength) {
      setMessage(value)
    }
  }, [maxLength])

  // Auto-resize textarea
  const adjustTextareaHeight = useCallback(() => {
    const textarea = textareaRef.current
    if (!textarea) return

    textarea.style.height = 'auto'
    const scrollHeight = textarea.scrollHeight
    const maxHeight = 200 // Maximum height in pixels

    textarea.style.height = `${Math.min(scrollHeight, maxHeight)}px`
  }, [])

  // Handle composition events for IME support
  const handleCompositionStart = useCallback(() => {
    setIsComposing(true)
  }, [])

  const handleCompositionEnd = useCallback(() => {
    setIsComposing(false)
  }, [])

  const characterCount = message.length
  const isOverLimit = characterCount > maxLength
  const isNearLimit = characterCount > maxLength * 0.8

  return (
    <div className={cn('flex flex-col gap-2 p-4 border-t bg-background', className)}>
      {/* Character count indicator */}
      {(isNearLimit || isOverLimit) && (
        <div className="flex justify-end">
          <span className={cn(
            'text-xs',
            isOverLimit ? 'text-destructive' : 'text-muted-foreground'
          )}>
            {characterCount}/{maxLength}
          </span>
        </div>
      )}

      <div className="flex gap-2 items-end">
        {/* Message textarea */}
        <div className="flex-1 relative">
          <Textarea
            ref={textareaRef}
            value={message}
            onChange={(e) => {
              handleInputChange(e.target.value)
              adjustTextareaHeight()
            }}
            onKeyDown={handleKeyDown}
            onCompositionStart={handleCompositionStart}
            onCompositionEnd={handleCompositionEnd}
            placeholder={disabled ? "Please wait..." : placeholder}
            disabled={disabled}
            className={cn(
              'min-h-[44px] max-h-[200px] resize-none pr-12',
              isOverLimit && 'border-destructive focus-visible:ring-destructive'
            )}
            rows={1}
            aria-label="Message input"
            aria-describedby={isOverLimit ? "character-limit-error" : undefined}
          />

          {/* Error message for character limit */}
          {isOverLimit && (
            <div
              id="character-limit-error"
              className="absolute -bottom-6 left-0 text-xs text-destructive"
              role="alert"
              aria-live="polite"
            >
              Message is too long. Please shorten it.
            </div>
          )}
        </div>

        {/* Send/Cancel button */}
        {isStreaming ? (
          <Button
            onClick={handleCancel}
            variant="outline"
            size="sm"
            className="h-11 px-3"
            aria-label="Cancel message generation"
          >
            <Square className="w-4 h-4" />
          </Button>
        ) : (
          <Button
            onClick={handleSubmit}
            disabled={!isValidMessage(message) || disabled}
            size="sm"
            className="h-11 px-3"
            aria-label="Send message"
          >
            {disabled ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Send className="w-4 h-4" />
            )}
          </Button>
        )}
      </div>

      {/* Keyboard shortcuts hint */}
      <div className="flex justify-between items-center text-xs text-muted-foreground">
        <span>
          Press <kbd className="px-1 py-0.5 bg-muted rounded text-xs">Enter</kbd> to send,
          <kbd className="px-1 py-0.5 bg-muted rounded text-xs ml-1">Shift+Enter</kbd> for new line
        </span>
        {isStreaming && (
          <span>
            Press <kbd className="px-1 py-0.5 bg-muted rounded text-xs">Esc</kbd> to cancel
          </span>
        )}
      </div>
    </div>
  )
}
