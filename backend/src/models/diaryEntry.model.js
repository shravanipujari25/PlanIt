import mongoose from 'mongoose'

const diaryEntrySchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      immutable: true,
    },
    entryDate: {
      type: String,
      required: true, // YYYY-MM-DD
      match: /^\d{4}-\d{2}-\d{2}$/,
    },
    title: {
      type: String,
      trim: true,
      default: '',
      maxlength: 150,
    },
    content: {
      type: String,
      default: '',
      maxlength: [10000, 'Diary entry cannot exceed 10000 characters'],
    },
    mood: {
      type: String,
      enum: ['amazing', 'good', 'okay', 'tired', 'low', null],
      default: null,
    },
    stickers: {
      type: [String],
      default: [],
    },
  },
  {
    timestamps: true,
  }
)

diaryEntrySchema.index({ userId: 1, entryDate: 1 }, { unique: true })

export const DiaryEntry =
  mongoose.models.DiaryEntry || mongoose.model('DiaryEntry', diaryEntrySchema)
