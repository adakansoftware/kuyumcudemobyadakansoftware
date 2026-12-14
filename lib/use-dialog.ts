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

// Inert content still scrolls when a wheel or swipe reaches the end of a panel.
// Leave native scrolling inside the dialog and browser zoom intact.
function containScroll(dialog: HTMLElement) {
  function canScroll(target: EventTarget | null, delta: number) {
    let node = target instanceof Element ? target : null
    while (node && dialog.contains(node)) {
      const limit = node.scrollHeight - node.clientHeight
      if (limit > 0 && /^(auto|scroll)$/.test(getComputedStyle(node).overflowY)) {
        if (delta < 0 ? node.scrollTop > 0 : node.scrollTop < limit - 0.5) return true
      }
      node = node.parentElement
    }
    return false
  }

  let touchY = 0
  function wheel(event: WheelEvent) {
    if (!event.ctrlKey && event.deltaY && !canScroll(event.target, event.deltaY)) event.preventDefault()
  }
  function start(event: TouchEvent) {
    touchY = event.touches[0].clientY
  }
  function move(event: TouchEvent) {
    if (event.touches.length !== 1) return
    const delta = touchY - event.touches[0].clientY
    touchY = event.touches[0].clientY
    if (event.cancelable && delta && !canScroll(event.target, delta)) event.preventDefault()
  }
  function key(event: KeyboardEvent) {
    if (event.defaultPrevented || event.isComposing || event.altKey || event.metaKey || event.ctrlKey) return
    const target = event.target
    if (!(target instanceof HTMLElement)) return
    const { key } = event
    if (key === ' ' && target.closest('button, input, select, textarea, summary')) return
    if (target.matches('textarea, select, input:not([type=checkbox])') && !key.startsWith('Page')) return
    const up = ['PageUp', 'Home', 'ArrowUp'].includes(key) || (key === ' ' && event.shiftKey)
    if (!up && !['PageDown', 'End', 'ArrowDown', ' '].includes(key)) return
    if (!canScroll(target, up ? -1 : 1)) event.preventDefault()
  }

  document.addEventListener('wheel', wheel, { passive: false })
  document.addEventListener('keydown', key)
  document.addEventListener('touchstart', start, { passive: true })
  document.addEventListener('touchmove', move, { passive: false })
  return () => {
    document.removeEventListener('wheel', wheel)
    document.removeEventListener('keydown', key)
    document.removeEventListener('touchstart', start)
    document.removeEventListener('touchmove', move)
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
    const releaseScroll = containScroll(dialog)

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
      releaseScroll()
      restoreBackground()
      if (opener instanceof HTMLElement && opener.isConnected) opener.focus({ preventScroll: true })
    }
  }, [open])

  // Removing a focused favorite or a search suggestion can leave focus on the body.
  useLayoutEffect(() => {
    if (open && document.activeElement === document.body) {
      ref.current?.focus({ preventScroll: true })
    }
  })

  return ref
}
