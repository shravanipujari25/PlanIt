import mongoose from 'mongoose'
import { env } from './env.js'
import { logger } from './logger.js'

let listenersRegistered = false

export async function connectDB(uri = env.MONGODB_URI) {
  if (!uri) {
    throw new Error('MONGODB_URI environment variable is missing')
  }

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

  try {
    await mongoose.connect(uri, {
      maxPoolSize: 10,
      minPoolSize: 2,
      serverSelectionTimeoutMS: 15000,
      connectTimeoutMS: 15000,
      socketTimeoutMS: 45000,
      autoIndex: !env.isProd,
    })
  } catch (err) {
    const msg = err?.message || 'Unknown database connection error'
    let hint = 'Verify MongoDB Atlas cluster status and network connectivity.'
    if (/querySrv|ENOTFOUND|ETIMEOUT|EAI_AGAIN/i.test(msg)) {
      hint = 'DNS/SRV resolution failed for MongoDB Atlas host. Check internet/DNS connectivity.'
    } else if (/ServerSelectionError|ReplicaSetNoPrimary|timed out|whitelist/i.test(msg)) {
      hint = 'MongoDB Atlas server selection timed out. Ensure your current IP is whitelisted in Atlas Network Access and the cluster is active.'
    } else if (/auth|Authentication failed/i.test(msg)) {
      hint = 'MongoDB authentication failed. Verify database username/password in backend/.env.'
    }
    logger.error({ err: msg, hint }, 'Failed to connect to MongoDB')
    throw err
  }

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
