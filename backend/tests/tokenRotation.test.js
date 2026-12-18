import test from 'node:test'
import assert from 'node:assert/strict'
import mongoose from 'mongoose'

import { RefreshSession } from '../src/models/refreshSession.model.js'
import * as tokenService from '../src/services/token.service.js'

test('RefreshSession schema supports historical rotation records & active lookup indexes', () => {
  assert.equal(RefreshSession.schema.path('revokedAt').options.default, null)
  assert.equal(RefreshSession.schema.path('tokenHash').options.unique, true)
  assert.notEqual(RefreshSession.schema.path('sessionId').options.unique, true)

  const indexes = RefreshSession.schema.indexes()
  assert.ok(
    indexes.some(
      ([fields]) =>
        fields.userId === 1 && fields.sessionId === 1 && fields.revokedAt === 1
    ),
    'RefreshSession must have { userId: 1, sessionId: 1, revokedAt: 1 } index'
  )
})

test('rotateRefreshToken rejects missing or invalid refresh JWTs with 401', async () => {
  await assert.rejects(
    () => tokenService.rotateRefreshToken(undefined),
    (err) => err.statusCode === 401
  )
  await assert.rejects(
    () => tokenService.rotateRefreshToken('not.a.valid.jwt'),
    (err) => err.statusCode === 401
  )
})

test('rotateRefreshToken uses a MongoDB transaction and aborts cleanly on failure', async () => {
  const userId = new mongoose.Types.ObjectId()
  let createdSession = null

  const origStartSession = mongoose.startSession
  const origCreate = RefreshSession.create
  const origFindOneAndUpdate = RefreshSession.findOneAndUpdate

  let txStarted = false
  let txEnded = false

  RefreshSession.create = async (doc) => {
    if (!Array.isArray(doc)) {
      createdSession = doc
      return doc
    }
    throw new Error('Simulated DB write conflict during rotation')
  }

  const { refreshToken } = await tokenService.createSessionTokens(userId)
  assert.ok(createdSession)

  mongoose.startSession = async () => ({
    withTransaction: async (fn) => {
      txStarted = true
      await fn()
    },
    endSession: async () => {
      txEnded = true
    },
  })

  RefreshSession.findOneAndUpdate = () => ({
    _id: new mongoose.Types.ObjectId(),
    userId,
    sessionId: createdSession.sessionId,
    tokenFamilyId: createdSession.tokenFamilyId,
    absoluteExpiresAt: new Date(Date.now() + 86_400_000),
  })

  try {
    await assert.rejects(
      () => tokenService.rotateRefreshToken(refreshToken),
      /Simulated DB write conflict/
    )
    assert.equal(txStarted, true)
    assert.equal(txEnded, true)
  } finally {
    mongoose.startSession = origStartSession
    RefreshSession.create = origCreate
    RefreshSession.findOneAndUpdate = origFindOneAndUpdate
  }
})
