'use client'

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Button } from '@/components/ui/button'
import { Settings, Palette, Keyboard, Moon, Sun, Monitor, Check } from 'lucide-react'
import { useTheme } from '@/components/theme/ThemeProvider'

interface SettingsMenuProps {
  children?: React.ReactNode
}

export function SettingsMenu({ children }: SettingsMenuProps) {
  const { theme, setTheme } = useTheme()

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        {children || (
          <Button variant="ghost" size="sm">
            <Settings className="w-4 h-4" />
          </Button>
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-[250px]">
        <DropdownMenuLabel>Settings</DropdownMenuLabel>
        <DropdownMenuSeparator />

        <DropdownMenuGroup>
          <DropdownMenuSub>
            <DropdownMenuSubTrigger>
              <Palette className="w-4 h-4 mr-2" />
              <span>Appearance</span>
            </DropdownMenuSubTrigger>
            <DropdownMenuSubContent>
              <DropdownMenuItem onClick={() => setTheme('light')}>
                <Sun className="w-4 h-4 mr-2" />
                <span>Light</span>
                {theme === 'light' && <Check className="w-4 h-4 ml-auto" />}
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setTheme('dark')}>
                <Moon className="w-4 h-4 mr-2" />
                <span>Dark</span>
                {theme === 'dark' && <Check className="w-4 h-4 ml-auto" />}
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setTheme('system')}>
                <Monitor className="w-4 h-4 mr-2" />
                <span>System</span>
                {theme === 'system' && <Check className="w-4 h-4 ml-auto" />}
              </DropdownMenuItem>
            </DropdownMenuSubContent>
          </DropdownMenuSub>
        </DropdownMenuGroup>

        <DropdownMenuSeparator />

        <DropdownMenuLabel className="flex items-center gap-2">
          <Keyboard className="w-3 h-3" />
          Keyboard Shortcuts
        </DropdownMenuLabel>
        <div className="px-2 py-1.5 space-y-2">
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>New chat</span>
            <kbd className="px-1.5 py-0.5 bg-muted border rounded font-mono">
              Ctrl+N
            </kbd>
          </div>
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>Toggle sidebar</span>
            <kbd className="px-1.5 py-0.5 bg-muted border rounded font-mono">
              Ctrl+B
            </kbd>
          </div>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
