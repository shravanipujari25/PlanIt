import mongoose from 'mongoose'
import { env } from './env.js'
import { logger } from './logger.js'

let listenersRegistered = false

export async function connectDB(uri = env.MONGODB_URI) {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection
  }

  if (!listenersRegistered) {
    listenersRegistered = true
    mongoose.connection.on('connected', () => {
      logger.info('MongoDB connected')
    })
    mongoose.connection.on('disconnected', () => {
      logger.warn('MongoDB disconnected')
    })
    mongoose.connection.on('reconnected', () => {
      logger.info('MongoDB reconnected')
    })
    mongoose.connection.on('error', (err) => {
      logger.error({ err: err.message }, 'MongoDB connection error')
    })
  }

  await mongoose.connect(uri, {
    maxPoolSize: 10,
    minPoolSize: 2,
    serverSelectionTimeoutMS: 5000,
    connectTimeoutMS: 10000,
    autoIndex: !env.isProd,
  })

  return mongoose.connection
}

export async function closeDB() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.connection.close()
    logger.info('MongoDB connection closed gracefully')
  }
}

export function getDBStatus() {
  const states = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting',
  }
  return {
    readyState: mongoose.connection.readyState,
    state: states[mongoose.connection.readyState] || 'unknown',
  }
}
