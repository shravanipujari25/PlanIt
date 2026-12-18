import mongoose from 'mongoose'

const refreshSessionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true, // Supports per-user session lookup and revocation
    },
    sessionId: {
      type: String,
      required: true,
      index: true, // Supports verifying active session in auth middleware
    },
    tokenHash: {
      type: String,
      required: true,
      unique: true, // Ensures O(1) lookup and uniqueness of SHA-256 refresh token hashes
    },
    tokenFamilyId: {
      type: String,
      required: true,
    },
    expiresAt: {
      type: Date,
      required: true,
    },
    absoluteExpiresAt: {
      type: Date,
      required: true,
    },
    revokedAt: {
      type: Date,
      default: null,
    },
    replacedByTokenHash: {
      type: String,
      default: null,
    },
    lastUsedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
)

// TTL index: MongoDB automatically purges expired session records after expiresAt
refreshSessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 })

// Compound index for active session verification and bulk user session revocation
refreshSessionSchema.index({ userId: 1, revokedAt: 1 })
refreshSessionSchema.index({ userId: 1, sessionId: 1, revokedAt: 1 })

// Compound index for revoking an entire token family upon refresh-token reuse detection
refreshSessionSchema.index({ tokenFamilyId: 1, revokedAt: 1 })

export const RefreshSession =
  mongoose.models.RefreshSession ||
  mongoose.model('RefreshSession', refreshSessionSchema)
