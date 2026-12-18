import mongoose from 'mongoose'

const userAchievementSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      immutable: true,
      index: true,
    },
    achievementId: {
      type: String,
      required: true,
      trim: true,
    },
    unlockedAt: {
      type: Date,
      required: true,
      default: Date.now,
    },
    progressSnapshot: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
)

userAchievementSchema.index({ userId: 1, achievementId: 1 }, { unique: true })

export const UserAchievement =
  mongoose.models.UserAchievement ||
  mongoose.model('UserAchievement', userAchievementSchema)
