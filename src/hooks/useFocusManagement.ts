'use client'

import { useRef, useCallback, useEffect } from 'react'

interface UseFocusManagementOptions {
  trapFocus?: boolean
  restoreFocus?: boolean
  autoFocus?: boolean
}

export function useFocusManagement(options: UseFocusManagementOptions = {}) {
  const containerRef = useRef<HTMLElement>(null)
  const previousActiveElementRef = useRef<HTMLElement | null>(null)

  // Get all focusable elements within the container
  const getFocusableElements = useCallback(() => {
    if (!containerRef.current) return []

    const focusableSelectors = [
      'button:not([disabled])',
      'input:not([disabled])',
      'textarea:not([disabled])',
      'select:not([disabled])',
      'a[href]',
      '[tabindex]:not([tabindex="-1"])',
      '[contenteditable="true"]'
    ].join(', ')

    return Array.from(
      containerRef.current.querySelectorAll(focusableSelectors)
    ) as HTMLElement[]
  }, [])

  // Focus the first focusable element
  const focusFirst = useCallback(() => {
    const focusableElements = getFocusableElements()
    if (focusableElements.length > 0) {
      focusableElements[0].focus()
    }
  }, [getFocusableElements])

  // Focus the last focusable element
  const focusLast = useCallback(() => {
    const focusableElements = getFocusableElements()
    if (focusableElements.length > 0) {
      focusableElements[focusableElements.length - 1].focus()
    }
  }, [getFocusableElements])

  // Focus the next focusable element
  const focusNext = useCallback(() => {
    const focusableElements = getFocusableElements()
    const currentIndex = focusableElements.indexOf(document.activeElement as HTMLElement)

    if (currentIndex === -1) {
      focusFirst()
    } else if (currentIndex < focusableElements.length - 1) {
      focusableElements[currentIndex + 1].focus()
    } else if (options.trapFocus) {
      focusFirst() // Wrap to first element
    }
  }, [getFocusableElements, focusFirst, options.trapFocus])

  // Focus the previous focusable element
  const focusPrevious = useCallback(() => {
    const focusableElements = getFocusableElements()
    const currentIndex = focusableElements.indexOf(document.activeElement as HTMLElement)

    if (currentIndex === -1) {
      focusLast()
    } else if (currentIndex > 0) {
      focusableElements[currentIndex - 1].focus()
    } else if (options.trapFocus) {
      focusLast() // Wrap to last element
    }
  }, [getFocusableElements, focusLast, options.trapFocus])

  // Handle tab key for focus trapping
  const handleKeyDown = useCallback((event: KeyboardEvent) => {
    if (!options.trapFocus || event.key !== 'Tab') return

    const focusableElements = getFocusableElements()
    if (focusableElements.length === 0) return

    const firstElement = focusableElements[0]
    const lastElement = focusableElements[focusableElements.length - 1]

    if (event.shiftKey) {
      // Shift + Tab (backward)
      if (document.activeElement === firstElement) {
        event.preventDefault()
        lastElement.focus()
      }
    } else {
      // Tab (forward)
      if (document.activeElement === lastElement) {
        event.preventDefault()
        firstElement.focus()
      }
    }
  }, [getFocusableElements, options.trapFocus])

  // Store the previously focused element when the container becomes active
  const storePreviousFocus = useCallback(() => {
    previousActiveElementRef.current = document.activeElement as HTMLElement
  }, [])

  // Restore focus to the previously focused element
  const restorePreviousFocus = useCallback(() => {
    if (options.restoreFocus && previousActiveElementRef.current) {
      previousActiveElementRef.current.focus()
      previousActiveElementRef.current = null
    }
  }, [options.restoreFocus])

  // Set up event listeners
  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    if (options.trapFocus) {
      container.addEventListener('keydown', handleKeyDown)
    }

    if (options.autoFocus) {
      storePreviousFocus()
      focusFirst()
    }

    return () => {
      if (options.trapFocus) {
        container.removeEventListener('keydown', handleKeyDown)
      }
    }
  }, [options.trapFocus, options.autoFocus, handleKeyDown, storePreviousFocus, focusFirst])

  return {
    containerRef,
    focusFirst,
    focusLast,
    focusNext,
    focusPrevious,
    storePreviousFocus,
    restorePreviousFocus,
    getFocusableElements
  }
}
