import test from 'node:test'
import assert from 'node:assert/strict'

// Provide minimal Vite import.meta.env shim for Node test runner
import {
  apiRequest,
  markAuthActive,
  refreshAccessTokenSingleFlight,
  setAccessToken,
  isRefreshBlocked,
} from '../src/services/apiClient.js'

test('Concurrent 401 responses trigger exactly 1 single-flight refresh', async () => {
  markAuthActive()
  setAccessToken('expired-token')

  let refreshCount = 0
  const origFetch = globalThis.fetch
  globalThis.fetch = async (url) => {
    if (String(url).endsWith('/auth/refresh')) {
      refreshCount += 1
      await new Promise((r) => setTimeout(r, 20))
      return new Response(
        JSON.stringify({ data: { accessToken: 'fresh-token' } }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      )
    }
    return new Response(JSON.stringify({ data: { ok: true } }), {
      status: refreshCount === 0 ? 401 : 200,
      headers: { 'Content-Type': 'application/json' },
    })
  }

  try {
    const results = await Promise.all([
      apiRequest('/tasks'),
      apiRequest('/focus/sessions'),
      apiRequest('/notifications'),
      apiRequest('/notifications/preferences'),
    ])
    assert.equal(refreshCount, 1)
    assert.ok(results.every((r) => r.ok === true))
  } finally {
    globalThis.fetch = origFetch
  }
})

test('401/403 from refresh sets terminal block until next login', async () => {
  markAuthActive()
  let refreshCount = 0
  const origFetch = globalThis.fetch
  globalThis.fetch = async () => {
    refreshCount += 1
    return new Response(JSON.stringify({ message: 'No session' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' },
    })
  }

  try {
    await refreshAccessTokenSingleFlight()
    await refreshAccessTokenSingleFlight()
    await refreshAccessTokenSingleFlight()
    assert.equal(refreshCount, 1)
    assert.equal(isRefreshBlocked(), true)

    // Login resets the block
    markAuthActive()
    assert.equal(isRefreshBlocked(), false)
  } finally {
    globalThis.fetch = origFetch
  }
})

test('429 from refresh respects Retry-After and stops immediate retries', async () => {
  markAuthActive()
  let refreshCount = 0
  const origFetch = globalThis.fetch
  globalThis.fetch = async () => {
    refreshCount += 1
    return new Response(JSON.stringify({ message: 'Too many requests' }), {
      status: 429,
      headers: { 'Content-Type': 'application/json', 'Retry-After': '120' },
    })
  }

  try {
    await refreshAccessTokenSingleFlight()
    await refreshAccessTokenSingleFlight()
    assert.equal(refreshCount, 1)
    assert.equal(isRefreshBlocked(), true)
  } finally {
    globalThis.fetch = origFetch
  }
})
