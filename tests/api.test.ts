import assert from 'node:assert/strict'
import { test } from 'node:test'
import { ApiError, retryDelay, searchShows } from '../src/api/tvmaze.ts'

test('retryDelay honours Retry-After and caps backoff', () => {
  assert.equal(retryDelay(0, '2'), 2000)
  assert.equal(retryDelay(0, null), 1000)
  assert.equal(retryDelay(1, null), 2000)
  assert.equal(retryDelay(10, null), 5000)
})

test('retries HTTP 429 a bounded number of times, then succeeds', async () => {
  const original = globalThis.fetch
  let calls = 0
  globalThis.fetch = (async () => {
    calls++
    if (calls < 3) return new Response('', { status: 429, headers: { 'Retry-After': '0' } })
    return Response.json([{ score: 1, show: { id: 1, name: 'X' } }])
  }) as typeof fetch
  try {
    const results = await searchShows('x')
    assert.equal(calls, 3)
    assert.equal(results[0].show.id, 1)
  } finally {
    globalThis.fetch = original
  }
})

test('gives up after repeated 429s with a clear error', async () => {
  const original = globalThis.fetch
  let calls = 0
  globalThis.fetch = (async () => {
    calls++
    return new Response('', { status: 429, headers: { 'Retry-After': '0' } })
  }) as typeof fetch
  try {
    await assert.rejects(searchShows('x'), (error: unknown) => error instanceof ApiError && error.status === 429)
    assert.equal(calls, 4)
  } finally {
    globalThis.fetch = original
  }
})

test('network failure becomes an ApiError', async () => {
  const original = globalThis.fetch
  globalThis.fetch = (async () => {
    throw new TypeError('Failed to fetch')
  }) as typeof fetch
  try {
    await assert.rejects(searchShows('x'), ApiError)
  } finally {
    globalThis.fetch = original
  }
})
