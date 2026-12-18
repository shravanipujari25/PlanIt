import test from 'node:test'
import assert from 'node:assert/strict'

import { env } from '../src/config/env.js'
import { verifyMailerConnection } from '../src/config/mailer.js'
import { sendViaBrevo } from '../src/services/email.service.js'

test('Brevo HTTPS REST API sends expected payload and handles errors gracefully', async () => {
  const origProvider = env.EMAIL_PROVIDER
  const origKey = env.BREVO_API_KEY
  const origEmail = env.BREVO_SENDER_EMAIL
  const origName = env.BREVO_SENDER_NAME
  const origConfigured = env.brevoConfigured
  const origFetch = globalThis.fetch

  env.EMAIL_PROVIDER = 'brevo'
  env.BREVO_API_KEY = 'test-brevo-key'
  env.BREVO_SENDER_EMAIL = 'noreply@planit.app'
  env.BREVO_SENDER_NAME = 'PlanIt'
  env.brevoConfigured = true

  let capturedUrl = null
  let capturedHeaders = null
  let capturedBody = null

  globalThis.fetch = async (url, opts) => {
    capturedUrl = url
    capturedHeaders = opts.headers
    capturedBody = JSON.parse(opts.body)
    return new Response(JSON.stringify({ messageId: '<msg-123@brevo>' }), {
      status: 201,
      headers: { 'content-type': 'application/json' },
    })
  }

  try {
    const verifyRes = await verifyMailerConnection()
    assert.equal(verifyRes.ok, true)
    assert.equal(verifyRes.provider, 'brevo')

    const res = await sendViaBrevo({
      to: 'user@example.com',
      subject: 'Reset your PlanIt password',
      html: '<p>Hello</p>',
      text: 'Hello',
      contextLabel: 'password_reset',
    })

    assert.equal(res.delivered, true)
    assert.equal(res.messageId, '<msg-123@brevo>')
    assert.equal(capturedUrl, 'https://api.brevo.com/v3/smtp/email')
    assert.equal(capturedHeaders['api-key'], 'test-brevo-key')
    assert.equal(capturedBody.sender.email, 'noreply@planit.app')
    assert.deepEqual(capturedBody.to, [{ email: 'user@example.com' }])

    // Non-2xx error must fail gracefully without throwing
    globalThis.fetch = async () =>
      new Response(JSON.stringify({ code: 'unauthorized', message: 'Bad key' }), {
        status: 401,
        headers: { 'content-type': 'application/json' },
      })

    const errRes = await sendViaBrevo({
      to: 'user@example.com',
      subject: 'Test',
      html: '<p>Test</p>',
      text: 'Test',
      contextLabel: 'test',
    })
    assert.equal(errRes.delivered, false)
    assert.equal(errRes.reason, 'delivery_failed')
  } finally {
    env.EMAIL_PROVIDER = origProvider
    env.BREVO_API_KEY = origKey
    env.BREVO_SENDER_EMAIL = origEmail
    env.BREVO_SENDER_NAME = origName
    env.brevoConfigured = origConfigured
    globalThis.fetch = origFetch
  }
})
