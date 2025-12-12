'use client'

import { useState, useCallback, useEffect } from 'react'
import { Sidebar } from '@/components/sidebar/Sidebar'
import { ChatInterface } from '@/components/chat/ChatInterface'
import { MessageInput } from '@/components/chat/MessageInput'
import { ModelSelector } from '@/components/models/ModelSelector'
import { Button } from '@/components/ui/button'
import { useConversations } from '@/hooks/useConversations'
import { useModels } from '@/hooks/useModels'
import { useStreamingChat } from '@/hooks/useStreamingChat'
import { useKeyboardShortcuts } from '@/hooks/useKeyboardShortcuts'
import { Menu } from 'lucide-react'
import { cn } from '@/lib/utils'
import { SettingsMenu } from '@/components/settings/SettingsMenu'
import { InfoMenu } from '@/components/settings/InfoMenu'
import {
  PanelResizeHandle,
  Panel,
  PanelGroup,
} from "react-resizable-panels"

export default function HomePage() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)

  // Hooks for managing state
  const {
    conversations,
    activeConversation,
    activeConversationId,
    createNewConversation,
    updateConversation,
    deleteConversation,
    renameConversation,
    selectConversation,
    autoGenerateTitle
  } = useConversations()

  const {
    models,
    selectedModel,
    currentModel,
    isLoading: modelsLoading,
    error: modelsError,
    selectModel,
    refreshModels
  } = useModels()

  const {
    isStreaming,
    streamingContent,
    streamingThinking,
    error: streamingError,
    sendMessage,
    cancelStream,
    clearError
  } = useStreamingChat({
    onConversationUpdate: updateConversation,
    onMessageComplete: (message) => {
      // Auto-generate title for new conversations
      if (activeConversation && activeConversation.messages.length <= 2) {
        autoGenerateTitle(activeConversation.id)
      }
    }
  })

  // Handle sending a message
  const handleSendMessage = useCallback(async (messageContent: string) => {
    if (!selectedModel) {
      console.error('No model selected')
      return
    }

    let conversation = activeConversation

    // Create new conversation if none exists
    if (!conversation) {
      conversation = createNewConversation(selectedModel, 'New Conversation')
    }

    // Send the message
    await sendMessage(conversation, messageContent, selectedModel)
  }, [activeConversation, selectedModel, createNewConversation, sendMessage])

  // Handle model selection
  const handleModelSelect = useCallback((modelName: string) => {
    selectModel(modelName)
  }, [selectModel])

  // Handle new conversation
  const handleNewConversation = useCallback(() => {
    if (selectedModel) {
      createNewConversation(selectedModel)
    }
  }, [selectedModel, createNewConversation])

  // Keyboard shortcuts
  useKeyboardShortcuts([
    {
      key: 'n',
      ctrlKey: true,
      action: handleNewConversation,
      description: 'New conversation'
    },
    {
      key: 'b',
      ctrlKey: true,
      action: () => setSidebarCollapsed(prev => !prev),
      description: 'Toggle sidebar'
    },
    {
      key: 'Escape',
      action: cancelStream,
      description: 'Cancel streaming'
    }
  ])

  return (
    <div className="h-screen bg-background overflow-hidden">
      <PanelGroup direction="horizontal">
        <Panel
          defaultSize={20}
          minSize={15}
          maxSize={30}
          collapsible={true}
          collapsedSize={4}
          onCollapse={() => setSidebarCollapsed(true)}
          onExpand={() => setSidebarCollapsed(false)}
          className={cn(
            "transition-all duration-300 ease-in-out",
            sidebarCollapsed && "min-w-[50px] max-w-[50px]"
          )}
        >
          <div className="h-full flex flex-col">
            <Sidebar
              conversations={conversations}
              activeConversationId={activeConversationId}
              onConversationSelect={selectConversation}
              onNewConversation={handleNewConversation}
              onDeleteConversation={deleteConversation}
              onRenameConversation={renameConversation}
              isCollapsed={sidebarCollapsed}
              onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
              className="h-full border-r-0"
            />
          </div>
        </Panel>

        <PanelResizeHandle className="w-1 bg-border hover:bg-primary/50 transition-colors" />

        <Panel defaultSize={80}>
          <div className="h-full flex flex-col min-w-0">
             {/* Header */}
            <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 flex-shrink-0">
              <div className="flex items-center justify-between p-4">
                <div className="flex items-center gap-4">
                  {/* Mobile toggle - hidden on desktop as panel handles it */}
                  <div className="md:hidden">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
                    >
                      <Menu className="w-4 h-4" />
                    </Button>
                  </div>

                  <div className="flex items-center gap-2">
                    <h1 className="text-lg font-semibold">Ollama Frontend</h1>
                    {activeConversation && (
                      <>
                        <span className="text-muted-foreground">•</span>
                        <span className="text-sm text-muted-foreground truncate max-w-[200px]">
                          {activeConversation.title}
                        </span>
                      </>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <ModelSelector
                    models={models}
                    selectedModel={selectedModel}
                    onModelSelect={handleModelSelect}
                    onRefresh={refreshModels}
                    isLoading={modelsLoading}
                  />
                  <SettingsMenu />
                  <InfoMenu />
                </div>
              </div>

              {(modelsError || streamingError) && (
                <div className="bg-destructive/10 border-b border-destructive/20 px-4 py-2">
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-destructive">
                      {modelsError || streamingError}
                    </p>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        clearError()
                        if (modelsError) refreshModels()
                      }}
                      className="text-destructive hover:text-destructive"
                    >
                      Retry
                    </Button>
                  </div>
                </div>
              )}
            </header>

            {/* Main Chat Area */}
            <div className="flex-1 flex flex-col min-h-0 overflow-hidden relative">
              <div className="flex-1 overflow-hidden relative">
                <ChatInterface
                  messages={activeConversation?.messages || []}
                  isLoading={isStreaming}
                  streamingContent={streamingContent}
                  className="h-full w-full"
                />
              </div>

              <div className="flex-shrink-0 bg-background p-4 z-10">
                <MessageInput
                  onSendMessage={handleSendMessage}
                  onCancelStream={cancelStream}
                  isStreaming={isStreaming}
                  disabled={!selectedModel || modelsLoading}
                  placeholder={
                    !selectedModel
                      ? "Select a model to start chatting..."
                      : modelsLoading
                      ? "Loading models..."
                      : "Type your message..."
                  }
                />
              </div>
            </div>
          </div>
        </Panel>
      </PanelGroup>
    </div>
  )
}
