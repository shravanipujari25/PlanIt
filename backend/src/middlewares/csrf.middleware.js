import { env } from '../config/env.js'
import { ApiError } from '../utils/ApiError.js'

function getAllowedOrigins() {
  const origins = new Set([new URL(env.APP_URL).origin])
  if (!env.isProd) {
    origins.add(`http://localhost:${env.PORT}`)
    origins.add(`http://127.0.0.1:${env.PORT}`)
  }
  return origins
}

/**
 * Same-origin & custom-header CSRF defense for cookie-authenticated endpoints
 * (e.g., /api/auth/refresh and /api/auth/logout).
 */
export function verifySameOriginCsrf(req, _res, next) {
  const allowedOrigins = getAllowedOrigins()
  const origin = req.headers.origin
  const referer = req.headers.referer

  if (origin && !allowedOrigins.has(origin)) {
    return next(new ApiError(403, 'Cross-origin request rejected'))
  }

  if (!origin && referer) {
    try {
      const refOrigin = new URL(referer).origin
      if (!allowedOrigins.has(refOrigin)) {
        return next(new ApiError(403, 'Cross-origin referer rejected'))
      }
    } catch {
      return next(new ApiError(403, 'Invalid referer header'))
    }
  }

  // Require explicit custom header for browser state-changing requests
  const requestedWith = req.headers['x-requested-with']
  if (origin && requestedWith !== 'PlanIt') {
    return next(new ApiError(403, 'Missing required CSRF verification header'))
  }

  return next()
}
