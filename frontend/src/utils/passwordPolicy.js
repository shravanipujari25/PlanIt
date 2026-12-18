export const PASSWORD_MIN_LENGTH = 8
export const PASSWORD_MAX_BYTES = 72

export function getUtf8ByteLength(value = '') {
  return new TextEncoder().encode(String(value)).length
}

export function validateNewPassword(password) {
  if (!password) {
    return 'Password is required.'
  }
  if (password.length < PASSWORD_MIN_LENGTH) {
    return 'Password must be at least 8 characters long.'
  }
  if (getUtf8ByteLength(password) > PASSWORD_MAX_BYTES) {
    return 'Password must not exceed 72 bytes.'
  }
  return null
}
