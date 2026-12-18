import { ApiResponse } from '../utils/ApiResponse.js'
import { asyncHandler } from '../utils/asyncHandler.js'
import * as diaryService from '../services/diary.service.js'

export const getDiary = asyncHandler(async (req, res) => {
  const data = await diaryService.getDiaryEntry(req.user.id, req.validatedQuery)
  res.status(200).json(new ApiResponse(200, data, 'Diary retrieved'))
})

export const upsertDiary = asyncHandler(async (req, res) => {
  const entry = await diaryService.upsertDiaryEntry(
    req.user.id,
    req.params.date,
    req.validatedBody
  )
  res.status(200).json(new ApiResponse(200, { entry }, 'Diary saved'))
})

export const removeDiary = asyncHandler(async (req, res) => {
  await diaryService.deleteDiaryEntry(req.user.id, req.params.date)
  res.status(200).json(new ApiResponse(200, null, 'Diary entry deleted'))
})
