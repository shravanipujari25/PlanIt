import mongoose from 'mongoose'
import { TeamProject } from '../models/teamProject.model.js'
import { TeamMember } from '../models/teamMember.model.js'
import { ApiError } from '../utils/ApiError.js'
import { asyncHandler } from '../utils/asyncHandler.js'

/**
 * Enforces project existence + active membership.
 * Returns 404 for non-members/outsiders to prevent project enumeration.
 */
export const requireTeamMembership = asyncHandler(async (req, _res, next) => {
  const { projectId } = req.params
  if (!mongoose.Types.ObjectId.isValid(projectId)) {
    throw new ApiError(400, 'Invalid project identifier')
  }

  const [project, membership] = await Promise.all([
    TeamProject.findById(projectId).lean(),
    TeamMember.findOne({ projectId, userId: req.user.id }).lean(),
  ])

  if (!project || !membership) {
    throw new ApiError(404, 'Team project not found')
  }

  req.teamProject = project
  req.teamMembership = membership
  next()
})

/**
 * Enforces owner-only permission after membership is verified.
 * Returns 403 for legitimate non-owner members.
 */
export const requireTeamOwner = (req, _res, next) => {
  if (!req.teamMembership) {
    return next(new ApiError(404, 'Team project not found'))
  }
  if (req.teamMembership.role !== 'owner') {
    return next(
      new ApiError(403, 'Only the project owner can perform this action')
    )
  }
  return next()
}
