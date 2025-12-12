'use client'

import { Model } from '@/types'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ChevronDown, Bot, Brain, Code, Eye, RefreshCw, AlertCircle } from 'lucide-react'
import { cn } from '@/lib/utils'
import { saveSelectedModel } from '@/lib/storage'
import { useState, useCallback } from 'react'

interface ModelSelectorProps {
  models: Model[]
  selectedModel: string
  onModelSelect: (modelName: string) => void
  onRefresh?: () => void
  onError?: (error: Error) => void
  isLoading?: boolean
  className?: string
}

export function ModelSelector({
  models,
  selectedModel,
  onModelSelect,
  onRefresh,
  onError,
  isLoading = false,
  className
}: ModelSelectorProps) {
  const [isSelecting, setIsSelecting] = useState(false)
  const [lastError, setLastError] = useState<string | null>(null)

  const currentModel = models.find(m => m.name === selectedModel)

  const handleModelSelect = useCallback(async (modelName: string) => {
    setIsSelecting(true)
    setLastError(null)

    try {
      // Save to local storage first
      const saved = saveSelectedModel(modelName)
      if (!saved) {
        throw new Error('Failed to save model selection to local storage')
      }

      // Call the parent handler
      onModelSelect(modelName)

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to select model'
      setLastError(errorMessage)

      if (onError) {
        onError(error instanceof Error ? error : new Error(errorMessage))
      }

      console.error('Model selection error:', error)
    } finally {
      setIsSelecting(false)
    }
  }, [onModelSelect, onError])

  const getModelIcon = (model: Model) => {
    if (model.isThinking) return <Brain className="w-4 h-4" />
    if (model.capabilities?.includes('coding')) return <Code className="w-4 h-4" />
    if (model.capabilities?.includes('vision')) return <Eye className="w-4 h-4" />
    return <Bot className="w-4 h-4" />
  }

  const getStatusColor = (status: Model['status']) => {
    switch (status) {
      case 'available':
        return 'bg-green-500'
      case 'loading':
        return 'bg-yellow-500'
      case 'error':
        return 'bg-red-500'
      default:
        return 'bg-gray-500'
    }
  }

  const groupedModels = models.reduce((acc, model) => {
    if (model.isThinking) {
      acc.thinking.push(model)
    } else if (model.capabilities?.includes('coding')) {
      acc.coding.push(model)
    } else if (model.capabilities?.includes('vision')) {
      acc.vision.push(model)
    } else {
      acc.general.push(model)
    }
    return acc
  }, {
    thinking: [] as Model[],
    coding: [] as Model[],
    vision: [] as Model[],
    general: [] as Model[]
  })

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          className={cn(
            'justify-between min-w-[200px] max-w-[300px]',
            lastError && 'border-destructive',
            className
          )}
          disabled={isLoading || isSelecting}
        >
          <div className="flex items-center gap-2 truncate">
            {currentModel ? (
              <>
                {getModelIcon(currentModel)}
                <span className="truncate">{currentModel.displayName}</span>
                <div className={cn(
                  'w-2 h-2 rounded-full',
                  getStatusColor(currentModel.status)
                )} />
              </>
            ) : (
              <>
                <Bot className="w-4 h-4" />
                <span>Select Model</span>
              </>
            )}
            {lastError && (
              <AlertCircle className="w-4 h-4 text-destructive ml-1" />
            )}
          </div>
          {isLoading || isSelecting ? (
            <RefreshCw className="w-4 h-4 animate-spin" />
          ) : (
            <ChevronDown className="w-4 h-4" />
          )}
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="start" className="w-[300px]">
        <div className="flex items-center justify-between px-2 py-1">
          <DropdownMenuLabel>Available Models</DropdownMenuLabel>
          {onRefresh && (
            <Button
              variant="ghost"
              size="sm"
              onClick={onRefresh}
              disabled={isLoading}
              className="h-6 w-6 p-0"
            >
              <RefreshCw className={cn(
                'w-3 h-3',
                isLoading && 'animate-spin'
              )} />
            </Button>
          )}
        </div>

        <DropdownMenuSeparator />

        {models.length === 0 ? (
          <DropdownMenuItem disabled>
            <div className="flex flex-col items-center gap-2 py-4 text-center">
              <Bot className="w-8 h-8 text-muted-foreground" />
              <div>
                <p className="font-medium">No models available</p>
                <p className="text-xs text-muted-foreground">
                  Make sure Ollama is running and has models installed
                </p>
              </div>
            </div>
          </DropdownMenuItem>
        ) : (
          <>
            {/* Thinking Models */}
            {groupedModels.thinking.length > 0 && (
              <>
                <DropdownMenuLabel className="text-xs text-muted-foreground px-2 py-1">
                  <div className="flex items-center gap-1">
                    <Brain className="w-3 h-3" />
                    Thinking Models
                  </div>
                </DropdownMenuLabel>
                {groupedModels.thinking.map((model) => (
                  <DropdownMenuItem
                    key={model.name}
                    onClick={() => handleModelSelect(model.name)}
                    className="flex items-center justify-between"
                    disabled={isSelecting}
                  >
                    <div className="flex items-center gap-2">
                      {getModelIcon(model)}
                      <div className="flex flex-col">
                        <span className="font-medium">{model.displayName}</span>
                        <span className="text-xs text-muted-foreground">{model.size}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="secondary" className="text-xs">
                        Reasoning
                      </Badge>
                      <div className={cn(
                        'w-2 h-2 rounded-full',
                        getStatusColor(model.status)
                      )} />
                    </div>
                  </DropdownMenuItem>
                ))}
                <DropdownMenuSeparator />
              </>
            )}

            {/* Coding Models */}
            {groupedModels.coding.length > 0 && (
              <>
                <DropdownMenuLabel className="text-xs text-muted-foreground px-2 py-1">
                  <div className="flex items-center gap-1">
                    <Code className="w-3 h-3" />
                    Coding Models
                  </div>
                </DropdownMenuLabel>
                {groupedModels.coding.map((model) => (
                  <DropdownMenuItem
                    key={model.name}
                    onClick={() => handleModelSelect(model.name)}
                    className="flex items-center justify-between"
                    disabled={isSelecting}
                  >
                    <div className="flex items-center gap-2">
                      {getModelIcon(model)}
                      <div className="flex flex-col">
                        <span className="font-medium">{model.displayName}</span>
                        <span className="text-xs text-muted-foreground">{model.size}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="secondary" className="text-xs">
                        Code
                      </Badge>
                      <div className={cn(
                        'w-2 h-2 rounded-full',
                        getStatusColor(model.status)
                      )} />
                    </div>
                  </DropdownMenuItem>
                ))}
                <DropdownMenuSeparator />
              </>
            )}

            {/* Vision Models */}
            {groupedModels.vision.length > 0 && (
              <>
                <DropdownMenuLabel className="text-xs text-muted-foreground px-2 py-1">
                  <div className="flex items-center gap-1">
                    <Eye className="w-3 h-3" />
                    Vision Models
                  </div>
                </DropdownMenuLabel>
                {groupedModels.vision.map((model) => (
                  <DropdownMenuItem
                    key={model.name}
                    onClick={() => handleModelSelect(model.name)}
                    className="flex items-center justify-between"
                    disabled={isSelecting}
                  >
                    <div className="flex items-center gap-2">
                      {getModelIcon(model)}
                      <div className="flex flex-col">
                        <span className="font-medium">{model.displayName}</span>
                        <span className="text-xs text-muted-foreground">{model.size}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="secondary" className="text-xs">
                        Vision
                      </Badge>
                      <div className={cn(
                        'w-2 h-2 rounded-full',
                        getStatusColor(model.status)
                      )} />
                    </div>
                  </DropdownMenuItem>
                ))}
                <DropdownMenuSeparator />
              </>
            )}

            {/* General Models */}
            {groupedModels.general.length > 0 && (
              <>
                <DropdownMenuLabel className="text-xs text-muted-foreground px-2 py-1">
                  <div className="flex items-center gap-1">
                    <Bot className="w-3 h-3" />
                    General Models
                  </div>
                </DropdownMenuLabel>
                {groupedModels.general.map((model) => (
                  <DropdownMenuItem
                    key={model.name}
                    onClick={() => handleModelSelect(model.name)}
                    className="flex items-center justify-between"
                    disabled={isSelecting}
                  >
                    <div className="flex items-center gap-2">
                      {getModelIcon(model)}
                      <div className="flex flex-col">
                        <span className="font-medium">{model.displayName}</span>
                        <span className="text-xs text-muted-foreground">{model.size}</span>
                      </div>
                    </div>
                    <div className={cn(
                      'w-2 h-2 rounded-full',
                      getStatusColor(model.status)
                    )} />
                  </DropdownMenuItem>
                ))}
              </>
            )}
          </>
        )}

        {/* Error display */}
        {lastError && (
          <>
            <DropdownMenuSeparator />
            <div className="px-2 py-2">
              <div className="flex items-center gap-2 text-xs text-destructive">
                <AlertCircle className="w-3 h-3" />
                <span className="flex-1">{lastError}</span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setLastError(null)}
                  className="h-4 w-4 p-0 text-destructive hover:text-destructive"
                >
                  ×
                </Button>
              </div>
              {onRefresh && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={onRefresh}
                  className="w-full mt-2 h-6 text-xs"
                  disabled={isLoading}
                >
                  <RefreshCw className="w-3 h-3 mr-1" />
                  Retry
                </Button>
              )}
            </div>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
