'use client'

import { useLayoutEffect, useRef } from 'react'

function tabStops(dialog: HTMLElement) {
  const elements = dialog.querySelectorAll<HTMLElement>(
    'a[href], button, input, select, textarea, summary, [tabindex]',
  )
  return Array.from(elements).filter((element) =>
    element.tabIndex >= 0 &&
    !element.matches(':disabled') &&
    !element.closest('[inert], [hidden], details:not([open]) > :not(summary)') &&
    element.getClientRects().length > 0 &&
    getComputedStyle(element).visibility === 'visible',
  )
}

// Keep the dialog's own backdrop interactive, including when nested in another dialog.
function isolateDialog(dialog: HTMLElement) {
  const siblings: HTMLElement[] = []
  let branch = dialog
  while (branch !== document.body && branch.parentElement) {
    for (const sibling of branch.parentElement.children) {
      if (sibling !== branch && sibling instanceof HTMLElement && !sibling.inert) {
        sibling.inert = true
        siblings.push(sibling)
      }
    }
    branch = branch.parentElement
  }
  return () => {
    for (const sibling of siblings) sibling.inert = false
  }
}

export function useDialog<T extends HTMLElement>(open: boolean, onClose: () => void) {
  const ref = useRef<T>(null)
  const close = useRef(onClose)
  useLayoutEffect(() => { close.current = onClose }, [onClose])

  useLayoutEffect(() => {
    const dialog = ref.current
    if (!open || !dialog) return

    const opener = document.activeElement
    const initial = dialog.querySelector<HTMLElement>('[data-autofocus], [autofocus]')
    const options = { preventScroll: true, focusVisible: false }
    if (!dialog.contains(opener)) {
      initial?.focus(options)
      if (!dialog.contains(document.activeElement)) dialog.focus(options)
    }
    const restoreBackground = isolateDialog(dialog)

    const handleKey = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.isComposing || dialog.closest('[inert]')) return
      const focused = document.activeElement
      const activeDialog = focused?.closest('[aria-modal="true"]')
      if (activeDialog && activeDialog !== dialog) return

      if (event.key === 'Escape') {
        event.preventDefault()
        close.current()
      } else if (event.key === 'Tab') {
        const stops = tabStops(dialog)
        const first = stops[0]
        const last = stops[stops.length - 1]
        const boundary = event.shiftKey ? first : last
        if (!first || !dialog.contains(focused) || focused === dialog || focused === boundary) {
          event.preventDefault()
          const target = event.shiftKey ? last : first
          if (target) target.focus()
          else dialog.focus(options)
        }
      }
    }

    document.addEventListener('keydown', handleKey)
    return () => {
      document.removeEventListener('keydown', handleKey)
      restoreBackground()
      if (opener instanceof HTMLElement && opener.isConnected) opener.focus({ preventScroll: true })
    }
  }, [open])

  return ref
}
