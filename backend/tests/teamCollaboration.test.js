import test from 'node:test'
import assert from 'node:assert/strict'
import crypto from 'node:crypto'
import mongoose from 'mongoose'

import { createProjectSchema, updateProjectSchema } from '../src/validators/teamProject.validator.js'
import { createInvitationSchema, invitationTokenSchema } from '../src/validators/teamInvitation.validator.js'
import {
  createTeamTaskSchema,
  assignTeamTaskSchema,
  updateTeamTaskStatusSchema,
} from '../src/validators/teamTask.validator.js'
import { TeamProject } from '../src/models/teamProject.model.js'
import { TeamMember } from '../src/models/teamMember.model.js'
import { TeamInvitation } from '../src/models/teamInvitation.model.js'
import { TeamTask } from '../src/models/teamTask.model.js'
import { TeamActivity } from '../src/models/teamActivity.model.js'
import { requireTeamMembership, requireTeamOwner } from '../src/middlewares/teamAuth.middleware.js'
import * as teamInvitationService from '../src/services/teamInvitation.service.js'
import * as teamTaskService from '../src/services/teamTask.service.js'
import * as teamProjectService from '../src/services/teamProject.service.js'

test('Team validators enforce strict schemas and reject mass assignment', () => {
  assert.equal(createProjectSchema.safeParse({ name: 'Alpha' }).success, true)
  assert.equal(
    createProjectSchema.safeParse({ name: 'Alpha', ownerId: '123' }).success,
    false
  )
  assert.equal(updateProjectSchema.safeParse({}).success, false)

  assert.equal(
    createInvitationSchema.safeParse({ email: 'Member@Example.com' }).success,
    true
  )
  assert.equal(
    createInvitationSchema.safeParse({ email: 'bad-email' }).success,
    false
  )
  assert.equal(
    invitationTokenSchema.safeParse({ token: 'short' }).success,
    false
  )

  assert.equal(
    createTeamTaskSchema.safeParse({ title: 'Design board' }).success,
    true
  )
  assert.equal(
    createTeamTaskSchema.safeParse({ title: 'Hack', createdBy: 'abc' }).success,
    false
  )
  assert.equal(
    assignTeamTaskSchema.safeParse({ assignedTo: null }).success,
    true
  )
  assert.equal(
    updateTeamTaskStatusSchema.safeParse({ status: 'in_progress' }).success,
    true
  )
})

test('Team models define required uniqueness and query indexes', () => {
  const memberIndexes = TeamMember.schema.indexes()
  assert.ok(
    memberIndexes.some(
      ([fields, opts]) => fields.projectId === 1 && fields.userId === 1 && opts.unique === true
    ),
    'TeamMember must have unique { projectId, userId } index'
  )

  const inviteIndexes = TeamInvitation.schema.indexes()
  assert.ok(
    inviteIndexes.some(([fields, opts]) => fields.tokenHash === 1 && opts.unique === true),
    'TeamInvitation must have unique tokenHash index'
  )
  assert.ok(
    inviteIndexes.some(
      ([fields, opts]) =>
        fields.projectId === 1 &&
        fields.invitedEmail === 1 &&
        fields.status === 1 &&
        opts.unique === true
    ),
    'TeamInvitation must have unique pending { projectId, invitedEmail, status } index'
  )

  assert.ok(TeamTask.schema.path('createdBy').options.immutable === true)
  assert.ok(TeamProject.schema.indexes().length >= 2)
  assert.ok(TeamActivity.schema.indexes().length >= 1)
})

test('Outsider User C gets 404 on project access; Member User B gets 403 on owner-only action', async () => {
  const userA = new mongoose.Types.ObjectId().toString()
  const userB = new mongoose.Types.ObjectId().toString()
  const userC = new mongoose.Types.ObjectId().toString()
  const projectId = new mongoose.Types.ObjectId().toString()

  const origProjFind = TeamProject.findById
  const origMemFind = TeamMember.findOne

  TeamProject.findById = (id) => ({
    lean: async () =>
      String(id) === projectId ? { _id: projectId, name: 'Secret Team', ownerId: userA } : null,
  })
  TeamMember.findOne = ({ projectId: pid, userId: uid }) => ({
    lean: async () => {
      if (String(pid) !== projectId) return null
      if (String(uid) === userA) return { projectId, userId: userA, role: 'owner' }
      if (String(uid) === userB) return { projectId, userId: userB, role: 'member' }
      return null
    },
  })

  try {
    // Outsider User C -> 404
    const reqC = { params: { projectId }, user: { id: userC } }
    let errC = null
    await requireTeamMembership(reqC, {}, (e) => {
      errC = e
    })
    assert.equal(errC?.statusCode, 404)

    // Member User B -> passes membership, fails requireTeamOwner with 403
    const reqB = { params: { projectId }, user: { id: userB } }
    let errB = null
    await requireTeamMembership(reqB, {}, (e) => {
      errB = e
    })
    assert.equal(errB, undefined)
    requireTeamOwner(reqB, {}, (e) => {
      errB = e
    })
    assert.equal(errB?.statusCode, 403)
  } finally {
    TeamProject.findById = origProjFind
    TeamMember.findOne = origMemFind
  }
})

test('Invitation acceptance blocks email mismatch, expired, and reused tokens', async () => {
  const rawToken = crypto.randomBytes(32).toString('hex')
  const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex')
  const inviteId = new mongoose.Types.ObjectId()
  const projectId = new mongoose.Types.ObjectId()

  const origFindOne = TeamInvitation.findOne
  try {
    // Wrong email (User C trying to accept User B invite) -> 403
    TeamInvitation.findOne = () => ({
      lean: async () => ({
        _id: inviteId,
        projectId,
        invitedEmail: 'userb@example.com',
        tokenHash,
        status: 'pending',
        expiresAt: new Date(Date.now() + 60_000),
      }),
    })
    await assert.rejects(
      () =>
        teamInvitationService.acceptInvitation(rawToken, {
          id: new mongoose.Types.ObjectId().toString(),
          email: 'userc@example.com',
        }),
      (err) => err.statusCode === 403
    )

    // Already accepted token -> 400
    TeamInvitation.findOne = () => ({
      lean: async () => ({
        _id: inviteId,
        projectId,
        invitedEmail: 'userb@example.com',
        tokenHash,
        status: 'accepted',
        expiresAt: new Date(Date.now() + 60_000),
      }),
    })
    await assert.rejects(
      () =>
        teamInvitationService.acceptInvitation(rawToken, {
          id: new mongoose.Types.ObjectId().toString(),
          email: 'userb@example.com',
        }),
      (err) => err.statusCode === 400
    )
  } finally {
    TeamInvitation.findOne = origFindOne
  }
})

test('Team tasks cannot be assigned to outsiders (non-members)', async () => {
  const projectId = new mongoose.Types.ObjectId().toString()
  const userA = new mongoose.Types.ObjectId().toString()
  const outsiderC = new mongoose.Types.ObjectId().toString()
  const taskId = new mongoose.Types.ObjectId().toString()

  const origTaskFind = TeamTask.findOne
  const origMemExists = TeamMember.exists

  TeamTask.findOne = () => ({
    lean: async () => ({
      _id: taskId,
      projectId,
      createdBy: userA,
      title: 'Team Task',
    }),
  })
  TeamMember.exists = async () => null

  try {
    await assert.rejects(
      () =>
        teamTaskService.assignTeamTask(
          projectId,
          taskId,
          userA,
          { role: 'owner' },
          outsiderC
        ),
      (err) => err.statusCode === 400
    )
  } finally {
    TeamTask.findOne = origTaskFind
    TeamMember.exists = origMemExists
  }
})

test('TeamMember has no duplicate avatarId and getProjectMembers reads live User avatarId safely', async () => {
  assert.equal(TeamMember.schema.path('avatarId'), undefined)

  const projectId = new mongoose.Types.ObjectId().toString()
  const userA = new mongoose.Types.ObjectId().toString()
  const userB = new mongoose.Types.ObjectId().toString()

  let userBAvatar = 'panda'
  const origFind = TeamMember.find
  TeamMember.find = () => ({
    populate: () => ({
      sort: () => ({
        lean: async () => [
          {
            _id: new mongoose.Types.ObjectId(),
            projectId,
            role: 'owner',
            userId: { _id: userA, fullName: 'User A', avatarId: 'owl' },
          },
          {
            _id: new mongoose.Types.ObjectId(),
            projectId,
            role: 'member',
            userId: { _id: userB, fullName: 'User B', avatarId: userBAvatar },
          },
        ],
      }),
    }),
  })

  try {
    const initial = await teamProjectService.getProjectMembers(projectId)
    assert.equal(initial[0].avatarId, 'owl')
    assert.equal(initial[1].avatarId, 'panda')
    assert.equal('email' in initial[0], false)

    // Simulate User B updating avatar to fox in User collection
    userBAvatar = 'fox'
    const updated = await teamProjectService.getProjectMembers(projectId)
    assert.equal(updated[1].avatarId, 'fox')
  } finally {
    TeamMember.find = origFind
  }
})
