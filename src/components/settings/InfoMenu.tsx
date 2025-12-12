'use client'

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Button } from '@/components/ui/button'
import { HelpCircle, Info, Github, ExternalLink } from 'lucide-react'

interface InfoMenuProps {
  children?: React.ReactNode
}

export function InfoMenu({ children }: InfoMenuProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        {children || (
          <Button variant="ghost" size="sm">
            <HelpCircle className="w-4 h-4" />
          </Button>
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-[280px]">
        <DropdownMenuLabel className="flex items-center gap-2">
          <Info className="w-4 h-4" />
          About Ollama Frontend
        </DropdownMenuLabel>
        <div className="px-2 py-2 text-xs text-muted-foreground leading-relaxed">
          <p className="mb-2">
            A modern, responsive web interface for interacting with Ollama language models.
          </p>
          <p>
            Built with Next.js, React, and Tailwind CSS.
          </p>
        </div>

        <DropdownMenuSeparator />

        <DropdownMenuItem asChild>
          <a
            href="https://github.com/ollama/ollama"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center cursor-pointer"
          >
            <Github className="w-4 h-4 mr-2" />
            <span>Ollama GitHub</span>
            <ExternalLink className="w-3 h-3 ml-auto" />
          </a>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
