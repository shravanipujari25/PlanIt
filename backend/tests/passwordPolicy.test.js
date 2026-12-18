import test from 'node:test'
import assert from 'node:assert/strict'

import {
  PASSWORD_MIN_LENGTH,
  PASSWORD_MAX_BYTES,
  validatePasswordStrength,
  hashPassword,
  verifyPassword,
} from '../src/services/password.service.js'
import {
  registerSchema,
  loginSchema,
  resetPasswordSchema,
} from '../src/validators/auth.validator.js'
import { changePasswordSchema } from '../src/validators/user.validator.js'

test('Password policy constants are 8 chars min and 72 UTF-8 bytes max', () => {
  assert.equal(PASSWORD_MIN_LENGTH, 8)
  assert.equal(PASSWORD_MAX_BYTES, 72)
})

test('Registration rejects 7-char password and accepts 8-char or longer valid passwords', () => {
  const shortRes = registerSchema.safeParse({
    fullName: 'Alice Planner',
    email: 'alice@example.com',
    password: 'Abc123!',
  })
  assert.equal(shortRes.success, false)
  assert.equal(
    shortRes.error.issues[0].message,
    'Password must be at least 8 characters long.'
  )

  const exact8Res = registerSchema.safeParse({
    fullName: 'Alice Planner',
    email: 'alice@example.com',
    password: 'Plan!t88',
  })
  assert.equal(exact8Res.success, true)

  const longRes = registerSchema.safeParse({
    fullName: 'Alice Planner',
    email: 'alice@example.com',
    password: 'MyVeryStrongPassphrase2026!',
  })
  assert.equal(longRes.success, true)
})

test('Passwords exceeding 72 UTF-8 bytes are rejected', () => {
  const over72 = 'a'.repeat(73)
  const check = validatePasswordStrength(over72)
  assert.equal(check.valid, false)

  const multiByteOver72 = '😀'.repeat(19) // 19 * 4 = 76 UTF-8 bytes
  assert.equal(validatePasswordStrength(multiByteOver72).valid, false)
})

test('Login accepts both 8-char and existing 15+ char passwords', () => {
  assert.equal(
    loginSchema.safeParse({ email: 'a@b.com', password: 'Plan!t88' }).success,
    true
  )
  assert.equal(
    loginSchema.safeParse({
      email: 'a@b.com',
      password: 'LegacyLongPassphrase123!',
    }).success,
    true
  )
})

test('Reset password and change password enforce 8-char minimum and confirmation match', () => {
  const token = 'a'.repeat(32)

  assert.equal(
    resetPasswordSchema.safeParse({
      token,
      password: 'short7!',
      confirmPassword: 'short7!',
    }).success,
    false
  )
  assert.equal(
    resetPasswordSchema.safeParse({
      token,
      password: 'Plan!t88',
      confirmPassword: 'Mismatch!',
    }).success,
    false
  )
  assert.equal(
    resetPasswordSchema.safeParse({
      token,
      password: 'Plan!t88',
      confirmPassword: 'Plan!t88',
    }).success,
    true
  )

  assert.equal(
    changePasswordSchema.safeParse({
      currentPassword: 'OldPassword!1',
      newPassword: 'Plan!t88',
      confirmPassword: 'Plan!t88',
    }).success,
    true
  )
  assert.equal(
    changePasswordSchema.safeParse({
      currentPassword: 'OldPassword!1',
      newPassword: 'short7!',
      confirmPassword: 'short7!',
    }).success,
    false
  )
})

test('Bcrypt hashes 8-char password with 12 rounds and rejects wrong password', async () => {
  const hash = await hashPassword('Plan!t88')
  assert.ok(hash.startsWith('$2b$12$') || hash.startsWith('$2a$12$'))
  assert.notEqual(hash, 'Plan!t88')
  assert.equal(await verifyPassword('Plan!t88', hash), true)
  assert.equal(await verifyPassword('WrongPass', hash), false)
})
