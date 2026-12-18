import { describe, it } from 'node:test'
import assert from 'node:assert/strict'

process.env.NODE_ENV = 'test'
process.env.MONGODB_URI =
  process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/planit_test_isolated'
process.env.ACCESS_TOKEN_SECRET = 'a'.repeat(64)
process.env.REFRESH_TOKEN_SECRET = 'b'.repeat(64)

const { ALLOWED_AVATAR_IDS } = await import('../src/constants/avatars.js')
const {
  updateProfileSchema,
  updateAvatarSchema,
  changePasswordSchema,
} = await import('../src/validators/user.validator.js')
const { buildPasswordChangedEmail } = await import(
  '../src/templates/passwordChanged.template.js'
)
const { sanitizeUser } = await import('../src/services/auth.service.js')

describe('User profile & avatar validators', () => {
  it('accepts valid fullName and trims whitespace', () => {
    const res = updateProfileSchema.safeParse({ fullName: '  Shravani P  ' })
    assert.equal(res.success, true)
    assert.equal(res.data.fullName, 'Shravani P')
  })

  it('rejects unexpected fields like email or role on profile update', () => {
    const res = updateProfileSchema.safeParse({
      fullName: 'Shravani',
      email: 'new@example.com',
    })
    assert.equal(res.success, false)
  })

  it('rejects empty fullName', () => {
    const res = updateProfileSchema.safeParse({ fullName: '   ' })
    assert.equal(res.success, false)
  })

  it('allows all 12 PlanIt character avatar IDs and rejects unknown IDs', () => {
    assert.equal(ALLOWED_AVATAR_IDS.length, 12)
    for (const id of ALLOWED_AVATAR_IDS) {
      assert.equal(updateAvatarSchema.safeParse({ avatarId: id }).success, true)
    }
    assert.equal(
      updateAvatarSchema.safeParse({ avatarId: 'https://evil.com/x.png' }).success,
      false
    )
    assert.equal(
      updateAvatarSchema.safeParse({ avatarId: 'unicorn' }).success,
      false
    )
  })
})

describe('Change password validator', () => {
  it('rejects weak newPassword (< 15 chars)', () => {
    const res = changePasswordSchema.safeParse({
      currentPassword: 'old passphrase here',
      newPassword: 'short',
      confirmPassword: 'short',
    })
    assert.equal(res.success, false)
  })

  it('rejects mismatched confirmPassword', () => {
    const res = changePasswordSchema.safeParse({
      currentPassword: 'old passphrase here',
      newPassword: 'new quiet morning passphrase',
      confirmPassword: 'different quiet morning passphrase',
    })
    assert.equal(res.success, false)
  })

  it('rejects reusing the current password', () => {
    const res = changePasswordSchema.safeParse({
      currentPassword: 'same quiet morning passphrase',
      newPassword: 'same quiet morning passphrase',
      confirmPassword: 'same quiet morning passphrase',
    })
    assert.equal(res.success, false)
  })

  it('accepts valid password change payload', () => {
    const res = changePasswordSchema.safeParse({
      currentPassword: 'old quiet morning passphrase',
      newPassword: 'new quiet morning passphrase',
      confirmPassword: 'new quiet morning passphrase',
    })
    assert.equal(res.success, true)
  })
})

describe('Password changed email template & user sanitization', () => {
  it('builds branded notification without leaking sensitive data', () => {
    const mail = buildPasswordChangedEmail({
      firstName: 'Alex',
      changedAt: new Date('2026-12-18T10:00:00Z'),
      forgotPasswordUrl: 'http://localhost:5173/forgot-password',
    })
    assert.equal(mail.subject, 'Your PlanIt password has been changed')
    assert.ok(mail.html.includes('Alex'))
    assert.ok(mail.text.includes('http://localhost:5173/forgot-password'))
  })

  it('rejects unexpected custom photo fields on profile and avatar updates', () => {
    assert.equal(
      updateProfileSchema.safeParse({
        fullName: 'Alex Morgan',
        profilePicture: 'https://example.com/pic.png',
      }).success,
      false
    )
    assert.equal(
      updateAvatarSchema.safeParse({
        avatarId: 'owl',
        customAvatarUrl: 'https://example.com/pic.png',
      }).success,
      false
    )
  })

  it('strips obsolete customAvatarUrl/profilePicture fields from sanitized user', () => {
    const safe = sanitizeUser({
      _id: '507f1f77bcf86cd799439011',
      fullName: 'Alex Morgan',
      email: 'alex@example.com',
      avatarId: 'fox',
      profilePicture: 'https://legacy.example.com/pic.png',
      createdAt: new Date('2026-12-01T00:00:00Z'),
      updatedAt: new Date('2026-12-18T00:00:00Z'),
    })
    assert.equal('profilePicture' in safe, false)
    assert.equal('customAvatarUrl' in safe, false)
    assert.equal(safe.avatarId, 'fox')
  })
})
