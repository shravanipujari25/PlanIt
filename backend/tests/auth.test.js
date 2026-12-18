import { describe, it } from 'node:test'
import assert from 'node:assert/strict'

process.env.NODE_ENV = 'test'
process.env.MONGODB_URI =
  process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/planit_test_isolated'
process.env.ACCESS_TOKEN_SECRET = 'a'.repeat(64)
process.env.REFRESH_TOKEN_SECRET = 'b'.repeat(64)

const {
  validatePasswordStrength,
  hashPassword,
  verifyPassword,
} = await import('../src/services/password.service.js')
const {
  signAccessToken,
  verifyAccessToken,
  hashToken,
} = await import('../src/services/token.service.js')
const {
  registerSchema,
  loginSchema,
  resetPasswordSchema,
} = await import('../src/validators/auth.validator.js')
const { validateBody } = await import(
  '../src/middlewares/validate.middleware.js'
)
const { createApp } = await import('../src/app.js')

describe('Password security policy', () => {
  it('rejects passwords shorter than 15 characters', () => {
    const res = validatePasswordStrength('ShortPass123!')
    assert.equal(res.valid, false)
  })

  it('rejects passwords exceeding 72 UTF-8 bytes', () => {
    const res = validatePasswordStrength('a'.repeat(73))
    assert.equal(res.valid, false)
  })

  it('accepts passphrases with spaces >= 15 characters', () => {
    const res = validatePasswordStrength('correct horse battery staple')
    assert.equal(res.valid, true)
  })

  it('hashes and verifies passwords with bcrypt', async () => {
    const passphrase = 'quiet morning coffee focus'
    const hash = await hashPassword(passphrase)
    assert.notEqual(hash, passphrase)
    assert.equal(await verifyPassword(passphrase, hash), true)
    assert.equal(await verifyPassword('wrong passphrase here', hash), false)
  })
})

describe('Auth Zod validators & NoSQL injection guard', () => {
  it('rejects unexpected fields on registration', () => {
    const parsed = registerSchema.safeParse({
      fullName: 'Alex Morgan',
      email: 'alex@example.com',
      password: 'a very long secure passphrase',
      role: 'admin',
    })
    assert.equal(parsed.success, false)
  })

  it('normalizes email on login', () => {
    const parsed = loginSchema.safeParse({
      email: '  Alex@Example.COM ',
      password: 'a very long secure passphrase',
    })
    assert.equal(parsed.success, true)
    assert.equal(parsed.data.email, 'alex@example.com')
  })

  it('rejects mismatched password confirmation on reset', () => {
    const parsed = resetPasswordSchema.safeParse({
      token: 'x'.repeat(32),
      password: 'a very long secure passphrase',
      confirmPassword: 'different long secure passphrase',
    })
    assert.equal(parsed.success, false)
  })

  it('blocks MongoDB operator keys in validateBody middleware', () => {
    const mw = validateBody(loginSchema)
    let capturedErr = null
    mw(
      { body: { email: { $gt: '' }, password: 'test' } },
      {},
      (err) => {
        capturedErr = err
      }
    )
    assert.ok(capturedErr)
    assert.equal(capturedErr.statusCode, 400)
  })
})

describe('JWT access token & hashing', () => {
  it('signs and verifies access tokens with subject and sessionId', () => {
    const token = signAccessToken({ userId: '507f1f77bcf86cd799439011', sessionId: 'sess-1' })
    const decoded = verifyAccessToken(token)
    assert.equal(decoded.sub, '507f1f77bcf86cd799439011')
    assert.equal(decoded.sid, 'sess-1')
    assert.equal(decoded.type, 'access')
  })

  it('produces deterministic SHA-256 hashes for tokens', () => {
    assert.equal(hashToken('sample-token'), hashToken('sample-token'))
    assert.notEqual(hashToken('sample-token'), hashToken('other-token'))
  })
})

describe('Express app initialization & API error responses', () => {
  it('returns JSON 404 for unknown /api routes and 503 for /api/health when DB disconnected', async () => {
    const { app } = await createApp()
    const server = app.listen(0)
    const address = server.address()
    const base = `http://127.0.0.1:${address.port}`

    try {
      const notFoundRes = await fetch(`${base}/api/does-not-exist`)
      assert.equal(notFoundRes.status, 404)
      const notFoundJson = await notFoundRes.json()
      assert.equal(notFoundJson.success, false)
      assert.ok(notFoundRes.headers.get('x-request-id'))

      const healthRes = await fetch(`${base}/api/health`)
      assert.equal(healthRes.status, 503)
      const healthJson = await healthRes.json()
      assert.equal(healthJson.data.status, 'degraded')
    } finally {
      await new Promise((resolve) => server.close(resolve))
    }
  })
})
