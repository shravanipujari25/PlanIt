import mongoose from 'mongoose'
import { ALLOWED_AVATAR_IDS, DEFAULT_AVATAR_ID } from '../constants/avatars.js'

const userSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true,
      minlength: [2, 'Full name must be at least 2 characters'],
      maxlength: [80, 'Full name cannot exceed 80 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email address is required'],
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: [254, 'Email address cannot exceed 254 characters'],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      select: false,
    },
    avatarId: {
      type: String,
      enum: ALLOWED_AVATAR_IDS,
      default: DEFAULT_AVATAR_ID,
      trim: true,
    },
    passwordChangedAt: {
      type: Date,
      default: null,
    },
    lastLoginAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.password
        delete ret.profilePicture
        delete ret.customAvatarUrl
        delete ret.__v
        return ret
      },
    },
    toObject: {
      transform(_doc, ret) {
        delete ret.password
        delete ret.profilePicture
        delete ret.customAvatarUrl
        delete ret.__v
        return ret
      },
    },
  }
)

export const User = mongoose.models.User || mongoose.model('User', userSchema)
