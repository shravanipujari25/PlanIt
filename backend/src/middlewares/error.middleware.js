import { ZodError } from 'zod'
import { env } from '../config/env.js'
import { logger } from '../config/logger.js'

export function errorMiddleware(err, req, res, _next) {
  const requestId = req.id || res.getHeader('X-Request-ID') || null

  let statusCode = err.statusCode || 500
  let message = err.message || 'Internal server error'
  let errors = Array.isArray(err.errors) ? err.errors : []

  // Malformed JSON body
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    statusCode = 400
    message = 'Malformed JSON request body'
  } else if (err.type === 'entity.too.large') {
    statusCode = 413
    message = 'Request payload exceeds maximum allowed size'
  } else if (err instanceof ZodError) {
    statusCode = 400
    message = 'Validation failed'
    errors = err.issues.map((issue) => ({
      field: issue.path.join('.') || 'body',
      message: issue.message,
    }))
  } else if (err.name === 'ValidationError' && err.errors) {
    // Mongoose validation error
    statusCode = 400
    message = 'Validation failed'
    errors = Object.values(err.errors).map((e) => ({
      field: e.path,
      message: e.message,
    }))
  } else if (err.code === 11000) {
    // MongoDB duplicate key
    statusCode = 409
    const field = Object.keys(err.keyPattern || {})[0] || 'record'
    message =
      field === 'email'
        ? 'An account with this email already exists'
        : `Duplicate value for ${field}`
  } else if (err.name === 'CastError') {
    statusCode = 400
    message = `Invalid ${err.path || 'identifier'} format`
  } else if (err.name === 'TokenExpiredError') {
    statusCode = 401
    message = 'Authentication token has expired'
  } else if (err.name === 'JsonWebTokenError') {
    statusCode = 401
    message = 'Invalid authentication token'
  } else if (
    err.name === 'MongooseServerSelectionError' ||
    err.name === 'MongoNetworkError'
  ) {
    statusCode = 503
    message = 'Database service temporarily unavailable'
  }

  if (statusCode >= 500) {
    logger.error(
      {
        requestId,
        statusCode,
        errName: err.name,
        errMessage: err.message,
      },
      'Unhandled API error'
    )
    if (env.isProd) {
      message = 'An unexpected error occurred. Please try again later.'
    }
  }

  res.status(statusCode).json({
    success: false,
    statusCode,
    message,
    errors,
    requestId,
    ...(env.isDev && statusCode >= 500 ? { stack: err.stack } : {}),
  })
}
