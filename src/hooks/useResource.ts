import { useCallback, useEffect, useRef, useState } from 'react'
import { isAbortError } from '../api/tvmaze'

export type Resource<T> =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'success'; data: T }
  | { status: 'error'; message: string }

interface Settled<T> {
  key: string
  result: Resource<T>
}

/**
 * Loads data for a key, caching results in memory.
 *
 * Stale data can never be shown: each request is aborted when the key changes,
 * and a stored result is only returned when it belongs to the current key.
 */
export function useResource<T>(
  key: string | null,
  load: (signal: AbortSignal) => Promise<T>,
  cache: Map<string, T>,
): Resource<T> & { retry: () => void } {
  const [settled, setSettled] = useState<Settled<T> | null>(null)
  const [attempt, setAttempt] = useState(0)
  const loadRef = useRef(load)

  // Keep the latest loader without re-running the request effect. Declared first, so it runs first.
  useEffect(() => {
    loadRef.current = load
  })

  const cached = key !== null ? cache.get(key) : undefined

  useEffect(() => {
    if (key === null || cache.has(key)) return
    const controller = new AbortController()
    loadRef
      .current(controller.signal)
      .then((data) => {
        cache.set(key, data)
        if (!controller.signal.aborted) setSettled({ key, result: { status: 'success', data } })
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted || isAbortError(error)) return
        const message = error instanceof Error ? error.message : 'Something went wrong.'
        setSettled({ key, result: { status: 'error', message } })
      })
    return () => controller.abort()
  }, [key, cache, attempt])

  const retry = useCallback(() => {
    setSettled(null)
    setAttempt((value) => value + 1)
  }, [])

  let result: Resource<T>
  if (key === null) result = { status: 'idle' }
  else if (cached !== undefined) result = { status: 'success', data: cached }
  else if (settled?.key === key) result = settled.result
  else result = { status: 'loading' }

  return { ...result, retry }
}
