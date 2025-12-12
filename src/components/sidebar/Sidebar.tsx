'use client'

import { Conversation } from '@/types'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import {
  MessageSquare,
  Plus,
  MoreHorizontal,
  Trash2,
  Edit3,
  X,
  Menu
} from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { cn } from '@/lib/utils'
import { useState } from 'react'

interface ConversationItemProps {
  conversation: Conversation
  isActive: boolean
  onClick: () => void
  onDelete: (id: string) => void
  onRename: (id: string, newTitle: string) => void
}

function ConversationItem({
  conversation,
  isActive,
  onClick,
  onDelete,
  onRename
}: ConversationItemProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [editTitle, setEditTitle] = useState(conversation.title)

  const handleRename = () => {
    if (editTitle.trim() && editTitle !== conversation.title) {
      onRename(conversation.id, editTitle.trim())
    }
    setIsEditing(false)
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleRename()
    } else if (e.key === 'Escape') {
      setEditTitle(conversation.title)
      setIsEditing(false)
    }
  }

  const formatDate = (date: Date) => {
    const now = new Date()
    const diff = now.getTime() - date.getTime()
    const days = Math.floor(diff / (1000 * 60 * 60 * 24))

    if (days === 0) return 'Today'
    if (days === 1) return 'Yesterday'
    if (days < 7) return `${days} days ago`

    return date.toLocaleDateString()
  }

  return (
    <div className={cn(
      'group flex items-center gap-2 p-2 rounded-lg cursor-pointer transition-colors',
      isActive
        ? 'bg-primary/10 text-primary'
        : 'hover:bg-muted/50'
    )}>
      <MessageSquare className="w-4 h-4 flex-shrink-0" />

      <div className="flex-1 min-w-0" onClick={onClick}>
        {isEditing ? (
          <input
            type="text"
            value={editTitle}
            onChange={(e) => setEditTitle(e.target.value)}
            onBlur={handleRename}
            onKeyDown={handleKeyDown}
            className="w-full bg-transparent border-none outline-none text-sm font-medium"
            autoFocus
          />
        ) : (
          <div className="space-y-1">
            <p className="text-sm font-medium truncate">{conversation.title}</p>
            <p className="text-xs text-muted-foreground">
              {formatDate(conversation.updatedAt)} • {conversation.messages.length} messages
            </p>
          </div>
        )}
      </div>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            size="sm"
            className="opacity-0 group-hover:opacity-100 transition-opacity h-6 w-6 p-0"
          >
            <MoreHorizontal className="w-3 h-3" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onClick={() => setIsEditing(true)}>
            <Edit3 className="w-4 h-4 mr-2" />
            Rename
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={() => onDelete(conversation.id)}
            className="text-destructive focus:text-destructive"
          >
            <Trash2 className="w-4 h-4 mr-2" />
            Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}

interface SidebarProps {
  conversations: Conversation[]
  activeConversationId: string | null
  onConversationSelect: (id: string) => void
  onNewConversation: () => void
  onDeleteConversation: (id: string) => void
  onRenameConversation: (id: string, newTitle: string) => void
  isCollapsed?: boolean
  onToggleCollapse?: () => void
  className?: string
}

export function Sidebar({
  conversations,
  activeConversationId,
  onConversationSelect,
  onNewConversation,
  onDeleteConversation,
  onRenameConversation,
  isCollapsed = false,
  onToggleCollapse,
  className
}: SidebarProps) {
  // Group conversations by date
  const groupedConversations = conversations.reduce((acc, conversation) => {
    const date = conversation.updatedAt.toDateString()
    if (!acc[date]) {
      acc[date] = []
    }
    acc[date].push(conversation)
    return acc
  }, {} as Record<string, Conversation[]>)

  const sortedGroups = Object.entries(groupedConversations).sort(
    ([a], [b]) => new Date(b).getTime() - new Date(a).getTime()
  )

  if (isCollapsed) {
    return (
      <div className={cn(
        'w-full h-full bg-muted/30 flex flex-col items-center py-4 gap-2',
        className
      )}>
        <Button
          variant="ghost"
          size="sm"
          onClick={onToggleCollapse}
          className="h-8 w-8 p-0"
        >
          <Menu className="w-4 h-4" />
        </Button>

        <Button
          variant="ghost"
          size="sm"
          onClick={onNewConversation}
          className="h-8 w-8 p-0"
        >
          <Plus className="w-4 h-4" />
        </Button>

        <Separator className="w-6" />

        <div className="flex flex-col gap-1">
          {conversations.slice(0, 5).map((conversation) => (
            <Button
              key={conversation.id}
              variant="ghost"
              size="sm"
              onClick={() => onConversationSelect(conversation.id)}
              className={cn(
                'h-8 w-8 p-0',
                activeConversationId === conversation.id && 'bg-primary/10'
              )}
            >
              <MessageSquare className="w-4 h-4" />
            </Button>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className={cn(
      'w-full h-full bg-muted/30 flex flex-col',
      className
    )}>
      {/* Header */}
      <div className="p-4 border-b">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold">Conversations</h2>
          <div className="flex gap-1">
            <Button
              variant="ghost"
              size="sm"
              onClick={onNewConversation}
              className="h-8 w-8 p-0"
            >
              <Plus className="w-4 h-4" />
            </Button>
            {onToggleCollapse && (
              <Button
                variant="ghost"
                size="sm"
                onClick={onToggleCollapse}
                className="h-8 w-8 p-0"
              >
                <X className="w-4 h-4" />
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Conversation List */}
      <ScrollArea className="flex-1">
        <div className="p-2 space-y-4">
          {conversations.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <MessageSquare className="w-8 h-8 mx-auto mb-2 opacity-50" />
              <p className="text-sm">No conversations yet</p>
              <p className="text-xs">Start a new chat to begin</p>
            </div>
          ) : (
            sortedGroups.map(([date, groupConversations]) => (
              <div key={date} className="space-y-2">
                <h3 className="text-xs font-medium text-muted-foreground px-2">
                  {(() => {
                    const today = new Date().toDateString()
                    const yesterday = new Date(new Date().getTime() - 86400000).toDateString()
                    const dateStr = new Date(date).toDateString()

                    if (dateStr === today) return 'Today'
                    if (dateStr === yesterday) return 'Yesterday'
                    return new Date(date).toLocaleDateString()
                  })()}
                </h3>
                <div className="space-y-1">
                  {groupConversations
                    .sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime())
                    .map((conversation) => (
                      <ConversationItem
                        key={conversation.id}
                        conversation={conversation}
                        isActive={activeConversationId === conversation.id}
                        onClick={() => onConversationSelect(conversation.id)}
                        onDelete={onDeleteConversation}
                        onRename={onRenameConversation}
                      />
                    ))}
                </div>
              </div>
            ))
          )}
        </div>
      </ScrollArea>
    </div>
  )
}
