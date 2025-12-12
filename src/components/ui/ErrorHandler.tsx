'use client'

import { useState, useEffect } from 'react'
import { AlertCircle, RefreshCw, X, ChevronDown, ChevronUp } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'

export type ErrorType = 'network' | 'api' | 'storage' | 'model' | 'unknown'

export interface ErrorState {
  id: string
  type: ErrorType
  message: string
  details?: string
  timestamp: Date
  retryable: boolean
  dismissed: boolean
}

interface ErrorHandlerProps {
  error: Error | ErrorState | null
  onRetry?: () => void
  onDismiss?: () => void
  showDetails?: boolean
  className?: string
  variant?: 'inline' | 'toast' | 'banner'
  autoHide?: boolean
  autoHideDelay?: number
}

export function ErrorHandler({
  error,
  onRetry,
  onDismiss,
  showDetails = false,
  className,
  variant = 'inline',
  autoHide = false,
  autoHideDelay = 5000
}: ErrorHandlerProps) {
  const [isExpanded, setIsExpanded] = useState(false)
  const [isVisible, setIsVisible] = useState(true)

  // Auto-hide functionality
  useEffect(() => {
    if (autoHide && error && isVisible) {
      const timer = setTimeout(() => {
        setIsVisible(false)
        onDismiss?.()
      }, autoHideDelay)

      return () => clearTimeout(timer)
    }
  }, [autoHide, autoHideDelay, error, isVisible, onDismiss])

  // Reset visibility when error changes
  useEffect(() => {
    if (error) {
      setIsVisible(true)
    }
  }, [error])

  if (!error || !isVisible) {
    return null
  }

  // Convert Error to ErrorState if needed
  const errorState: ErrorState = error instanceof Error
    ? {
        id: `error-${Date.now()}`,
        type: 'unknown',
        message: error.message,
        details: error.stack,
        timestamp: new Date(),
        retryable: true,
        dismissed: false
      }
    : error

  const getErrorTypeColor = (type: ErrorType) => {
    switch (type) {
      case 'network':
        return 'bg-orange-500'
      case 'api':
        return 'bg-red-500'
      case 'storage':
        return 'bg-yellow-500'
      case 'model':
        return 'bg-purple-500'
      default:
        return 'bg-gray-500'
    }
  }

  const getErrorTypeLabel = (type: ErrorType) => {
    switch (type) {
      case 'network':
        return 'Network Error'
      case 'api':
        return 'API Error'
      case 'storage':
        return 'Storage Error'
      case 'model':
        return 'Model Error'
      default:
        return 'Error'
    }
  }

  const getSuggestedActions = (type: ErrorType) => {
    switch (type) {
      case 'network':
        return 'Check your internet connection and try again.'
      case 'api':
        return 'The server may be temporarily unavailable. Please try again in a moment.'
      case 'storage':
        return 'Your browser storage may be full. Try clearing some data or using a different browser.'
      case 'model':
        return 'The selected model may be unavailable. Try selecting a different model.'
      default:
        return 'An unexpected error occurred. Please try again.'
    }
  }

  const handleDismiss = () => {
    setIsVisible(false)
    onDismiss?.()
  }

  const handleRetry = () => {
    setIsVisible(false)
    onRetry?.()
  }

  const baseClasses = cn(
    'flex items-start gap-3 p-4 border-l-4',
    variant === 'toast' && 'rounded-lg shadow-lg',
    variant === 'banner' && 'w-full',
    variant === 'inline' && 'rounded-md',
    className
  )

  const borderColor = cn(
    errorState.type === 'network' && 'border-l-orange-500',
    errorState.type === 'api' && 'border-l-red-500',
    errorState.type === 'storage' && 'border-l-yellow-500',
    errorState.type === 'model' && 'border-l-purple-500',
    errorState.type === 'unknown' && 'border-l-gray-500'
  )

  const bgColor = cn(
    errorState.type === 'network' && 'bg-orange-50 dark:bg-orange-950/20',
    errorState.type === 'api' && 'bg-red-50 dark:bg-red-950/20',
    errorState.type === 'storage' && 'bg-yellow-50 dark:bg-yellow-950/20',
    errorState.type === 'model' && 'bg-purple-50 dark:bg-purple-950/20',
    errorState.type === 'unknown' && 'bg-gray-50 dark:bg-gray-950/20'
  )

  return (
    <Card className={cn(baseClasses, borderColor, bgColor)}>
      <div className="flex-shrink-0 mt-0.5">
        <AlertCircle className="w-5 h-5 text-destructive" />
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <Badge
                variant="outline"
                className={cn(
                  'text-xs',
                  errorState.type === 'network' && 'border-orange-500 text-orange-700 dark:text-orange-300',
                  errorState.type === 'api' && 'border-red-500 text-red-700 dark:text-red-300',
                  errorState.type === 'storage' && 'border-yellow-500 text-yellow-700 dark:text-yellow-300',
                  errorState.type === 'model' && 'border-purple-500 text-purple-700 dark:text-purple-300',
                  errorState.type === 'unknown' && 'border-gray-500 text-gray-700 dark:text-gray-300'
                )}
              >
                <div className={cn('w-2 h-2 rounded-full mr-1', getErrorTypeColor(errorState.type))} />
                {getErrorTypeLabel(errorState.type)}
              </Badge>
              <span className="text-xs text-muted-foreground">
                {errorState.timestamp.toLocaleTimeString()}
              </span>
            </div>

            <p className="text-sm font-medium text-foreground mb-1">
              {errorState.message}
            </p>

            <p className="text-xs text-muted-foreground mb-3">
              {getSuggestedActions(errorState.type)}
            </p>

            {/* Details section */}
            {(showDetails || errorState.details) && (
              <div className="mt-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setIsExpanded(!isExpanded)}
                  className="h-6 px-2 text-xs text-muted-foreground hover:text-foreground"
                >
                  {isExpanded ? (
                    <>
                      <ChevronUp className="w-3 h-3 mr-1" />
                      Hide Details
                    </>
                  ) : (
                    <>
                      <ChevronDown className="w-3 h-3 mr-1" />
                      Show Details
                    </>
                  )}
                </Button>

                {isExpanded && errorState.details && (
                  <div className="mt-2 p-2 bg-muted rounded text-xs font-mono text-muted-foreground overflow-x-auto">
                    <pre className="whitespace-pre-wrap">{errorState.details}</pre>
                  </div>
                )}
              </div>
            )}

            {/* Action buttons */}
            <div className="flex items-center gap-2 mt-3">
              {errorState.retryable && onRetry && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleRetry}
                  className="h-7 px-3 text-xs"
                >
                  <RefreshCw className="w-3 h-3 mr-1" />
                  Retry
                </Button>
              )}

              {onDismiss && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleDismiss}
                  className="h-7 px-3 text-xs text-muted-foreground hover:text-foreground"
                >
                  Dismiss
                </Button>
              )}
            </div>
          </div>

          {/* Close button */}
          <Button
            variant="ghost"
            size="sm"
            onClick={handleDismiss}
            className="h-6 w-6 p-0 text-muted-foreground hover:text-foreground"
          >
            <X className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </Card>
  )
}

// Utility function to create error states
export function createErrorState(
  type: ErrorType,
  message: string,
  details?: string,
  retryable: boolean = true
): ErrorState {
  return {
    id: `error-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    type,
    message,
    details,
    timestamp: new Date(),
    retryable,
    dismissed: false
  }
}

// Utility function to categorize errors
export function categorizeError(error: Error): ErrorType {
  const message = error.message.toLowerCase()

  if (message.includes('network') || message.includes('fetch') || message.includes('connection')) {
    return 'network'
  }

  if (message.includes('api') || message.includes('server') || message.includes('http')) {
    return 'api'
  }

  if (message.includes('storage') || message.includes('quota') || message.includes('localStorage')) {
    return 'storage'
  }

  if (message.includes('model') || message.includes('ollama')) {
    return 'model'
  }

  return 'unknown'
}
