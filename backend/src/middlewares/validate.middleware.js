import { ApiError } from '../utils/ApiError.js'

function containsDangerousKeys(value, depth = 0) {
  if (depth > 8 || value === null || typeof value !== 'object') return false
  if (Array.isArray(value)) {
    return value.some((item) => containsDangerousKeys(item, depth + 1))
  }
  for (const key of Object.keys(value)) {
    if (
      key.startsWith('$') ||
      key.includes('.') ||
      key === '__proto__' ||
      key === 'constructor' ||
      key === 'prototype'
    ) {
      return true
    }
    if (containsDangerousKeys(value[key], depth + 1)) return true
  }
  return false
}

export function validateBody(schema) {
  return (req, _res, next) => {
    if (containsDangerousKeys(req.body)) {
      return next(
        new ApiError(400, 'Invalid characters or operators in request body')
      )
    }

    const result = schema.safeParse(req.body)
    if (!result.success) {
      return next(result.error)
    }

    req.validatedBody = result.data
    return next()
  }
}

export function validateQuery(schema) {
  return (req, _res, next) => {
    if (containsDangerousKeys(req.query)) {
      return next(
        new ApiError(400, 'Invalid characters or operators in query parameters')
      )
    }

    const result = schema.safeParse(req.query)
    if (!result.success) {
      return next(result.error)
    }

    req.validatedQuery = result.data
    return next()
  }
}

export function validateParamId(paramName, schema) {
  return (req, _res, next) => {
    const result = schema.safeParse(req.params[paramName])
    if (!result.success) {
      return next(result.error)
    }
    return next()
  }
}
