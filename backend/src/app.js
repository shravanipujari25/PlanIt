import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { createRequire } from 'node:module'
import express from 'express'
import helmet from 'helmet'
import cookieParser from 'cookie-parser'
import { env } from './config/env.js'
import { httpLogger } from './config/logger.js'
import { generalApiLimiter } from './middlewares/rateLimiter.middleware.js'
import { notFoundMiddleware } from './middlewares/notFound.middleware.js'
import { errorMiddleware } from './middlewares/error.middleware.js'
import healthRoutes from './routes/health.routes.js'
import authRoutes from './routes/auth.routes.js'
import userRoutes from './routes/user.routes.js'
import taskRoutes from './routes/task.routes.js'
import dashboardRoutes from './routes/dashboard.routes.js'
import calendarRoutes from './routes/calendar.routes.js'
import diaryRoutes from './routes/diary.routes.js'
import focusRoutes from './routes/focus.routes.js'
import analyticsRoutes from './routes/analytics.routes.js'
import gardenRoutes from './routes/garden.routes.js'
import achievementRoutes from './routes/achievement.routes.js'
import teamRoutes from './routes/team.routes.js'
import notificationRoutes from './routes/notification.routes.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const repoRoot = path.resolve(__dirname, '../..')
const frontendRoot = path.join(repoRoot, 'frontend')
const frontendDist = path.join(frontendRoot, 'dist')

function buildCspDirectives() {
  if (env.isDev) {
    return {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", "'unsafe-inline'", "'unsafe-eval'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", 'data:', 'blob:'],
      fontSrc: ["'self'", 'data:'],
      connectSrc: ["'self'", 'ws:', 'wss:'],
      objectSrc: ["'none'"],
      frameAncestors: ["'none'"],
      baseUri: ["'self'"],
      formAction: ["'self'"],
    }
  }

  return {
    defaultSrc: ["'self'"],
    scriptSrc: ["'self'"],
    styleSrc: ["'self'", "'unsafe-inline'"],
    imgSrc: ["'self'", 'data:', 'blob:'],
    fontSrc: ["'self'", 'data:'],
    connectSrc: ["'self'"],
    objectSrc: ["'none'"],
    frameAncestors: ["'none'"],
    baseUri: ["'self'"],
    formAction: ["'self'"],
    upgradeInsecureRequests: [],
  }
}

export async function createApp({ httpServer = null } = {}) {
  const app = express()

  app.disable('x-powered-by')
  if (env.TRUST_PROXY === 'true') {
    app.set('trust proxy', 1)
  }

  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: buildCspDirectives(),
      },
      crossOriginEmbedderPolicy: false,
      referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
      hsts: env.isProd
        ? { maxAge: 31536000, includeSubDomains: true, preload: true }
        : false,
    })
  )

  app.use(httpLogger)
  app.use(cookieParser())
  app.use(express.json({ limit: '16kb' }))
  app.use(express.urlencoded({ extended: false, limit: '16kb' }))

  // API routes (registered before Vite / static SPA fallback)
  app.use('/api', generalApiLimiter)
  app.use('/api/health', healthRoutes)
  app.use('/api/auth', authRoutes)
  app.use('/api/users', userRoutes)
  app.use('/api/tasks', taskRoutes)
  app.use('/api/dashboard', dashboardRoutes)
  app.use('/api/calendar', calendarRoutes)
  app.use('/api/diary', diaryRoutes)
  app.use('/api/focus', focusRoutes)
  app.use('/api/analytics', analyticsRoutes)
  app.use('/api/garden', gardenRoutes)
  app.use('/api/achievements', achievementRoutes)
  app.use('/api/teams', teamRoutes)
  app.use('/api/notifications', notificationRoutes)

  // Unknown /api/* routes always return JSON 404 instead of React HTML
  app.use('/api', notFoundMiddleware)

  let viteServer = null

  if (env.isDev) {
    // Resolve Vite from frontend/node_modules so backend does not duplicate Vite
    const frontendRequire = createRequire(path.join(frontendRoot, 'package.json'))
    const viteEntryPath = frontendRequire.resolve('vite')
    const { createServer: createViteServer } = await import(
      pathToFileURL(viteEntryPath).href
    )

    viteServer = await createViteServer({
      root: frontendRoot,
      configFile: path.join(frontendRoot, 'vite.config.js'),
      appType: 'custom',
      server: {
        middlewareMode: true,
        hmr: httpServer ? { server: httpServer } : true,
      },
    })

    app.use(viteServer.middlewares)

    app.get('/{*splat}', async (req, res, next) => {
      if (req.originalUrl.startsWith('/api')) {
        return next()
      }
      try {
        const indexPath = path.join(frontendRoot, 'index.html')
        const rawHtml = await fs.readFile(indexPath, 'utf-8')
        const transformedHtml = await viteServer.transformIndexHtml(
          req.originalUrl,
          rawHtml
        )
        res
          .status(200)
          .set({ 'Content-Type': 'text/html', 'Cache-Control': 'no-store' })
          .end(transformedHtml)
      } catch (err) {
        viteServer.ssrFixStacktrace(err)
        next(err)
      }
    })
  } else if (!env.isTest) {
    // Production: serve hashed assets with long-term caching, never cache index.html
    app.use(
      express.static(frontendDist, {
        index: false,
        maxAge: '1y',
        immutable: true,
        setHeaders(res, filePath) {
          if (filePath.endsWith('index.html')) {
            res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate')
          }
        },
      })
    )

    app.get('/{*splat}', (req, res, next) => {
      if (req.originalUrl.startsWith('/api')) {
        return next()
      }
      res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate')
      res.sendFile(path.join(frontendDist, 'index.html'))
    })
  }

  app.use(errorMiddleware)

  return { app, viteServer }
}
