import { useSyncExternalStore } from 'react'

/**
 * A minimal client-side router built on the History API.
 * It keeps the app free of a routing dependency while there are only a few flat routes.
 */

const NAVIGATE_EVENT = 'app:navigate'

interface NavigateOptions {
  replace?: boolean
  /** Data for the next page, kept in the history entry (so it must be serialisable). */
  state?: unknown
}

function subscribe(onChange: () => void): () => void {
  window.addEventListener('popstate', onChange)
  window.addEventListener(NAVIGATE_EVENT, onChange)
  return () => {
    window.removeEventListener('popstate', onChange)
    window.removeEventListener(NAVIGATE_EVENT, onChange)
  }
}

/** The state the current history entry was created with (see `navigate`). */
export function getHistoryState(): unknown {
  return window.history.state
}

/** Drops the current entry's state, so a reload or Back doesn't act on it again. */
export function clearHistoryState(): void {
  window.history.replaceState(null, '', window.location.href)
}

function getPathname(): string {
  return window.location.pathname
}

/** Strips a trailing slash so "/budgets/" and "/budgets" match the same route. */
export function normalizePath(path: string): string {
  return path.length > 1 ? path.replace(/\/+$/, '') : path
}

export function usePathname(): string {
  return normalizePath(useSyncExternalStore(subscribe, getPathname))
}

export function navigate(to: string, { replace = false, state = null }: NavigateOptions = {}): void {
  if (to === window.location.pathname) return
  if (replace) {
    window.history.replaceState(state, '', to)
  } else {
    window.history.pushState(state, '', to)
  }
  window.dispatchEvent(new Event(NAVIGATE_EVENT))
}
