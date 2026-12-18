import bcrypt from 'bcrypt'
import { env } from '../config/env.js'

// Precomputed dummy bcrypt hash (12 rounds) for timing-safe nonexistent user checks
const DUMMY_HASH =
  '$2b$12$C6UzMDM.H6dfI/f/IKxGhu6N7xP8b6yF9p7M5c8vG4V4R0X5P4r9W'

export const PASSWORD_MIN_LENGTH = 8
export const PASSWORD_MAX_BYTES = 72

const COMMON_PASSWORDS = new Set([
  'password',
  '12345678',
  'qwerty12',
  'letmein1',
  'welcome1',
  'admin123',
  'planit12',
  'password1234567',
  '123456789012345',
  '1234567890123456',
  'qwertyuiopasdfg',
  'letmein12345678',
  'welcome12345678',
  'planit123456789',
  'admin1234567890',
])

export function validatePasswordStrength(password) {
  if (typeof password !== 'string') {
    return { valid: false, message: 'Password must be a string' }
  }
  if (password.length < PASSWORD_MIN_LENGTH) {
    return {
      valid: false,
      message: 'Password must be at least 8 characters long.',
    }
  }
  if (Buffer.byteLength(password, 'utf8') > PASSWORD_MAX_BYTES) {
    return {
      valid: false,
      message: 'Password must not exceed 72 bytes.',
    }
  }
  if (COMMON_PASSWORDS.has(password.toLowerCase().trim())) {
    return {
      valid: false,
      message: 'Please choose a less common password.',
    }
  }
  return { valid: true }
}

export async function hashPassword(password) {
  return bcrypt.hash(password, env.BCRYPT_SALT_ROUNDS)
}

export async function verifyPassword(password, passwordHash) {
  if (!password || !passwordHash) return false
  if (Buffer.byteLength(password, 'utf8') > 72) return false
  return bcrypt.compare(password, passwordHash)
}

export async function dummyPasswordCompare(password) {
  const safe = typeof password === 'string' ? password.slice(0, 72) : ''
  await bcrypt.compare(safe, DUMMY_HASH)
}
