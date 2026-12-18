function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

export function buildTeamInvitationEmail({
  inviterName,
  projectName,
  inviteUrl,
}) {
  const safeInviter = escapeHtml(inviterName || 'A teammate')
  const safeProject = escapeHtml(projectName || 'a PlanIt project')
  const safeUrl = escapeHtml(inviteUrl)

  const subject = "You're invited to collaborate on PlanIt!"

  const html = `
  <div style="background:#FFFEF5;padding:32px 16px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#171717;">
    <div style="max-width:520px;margin:0 auto;background:#FFFFFF;border:2px solid #171717;border-radius:24px;overflow:hidden;">
      <div style="background:#2563EB;padding:20px 24px;color:#FFFFFF;">
        <span style="display:inline-block;background:#FDE047;color:#171717;font-weight:800;font-size:11px;padding:4px 10px;border-radius:999px;letter-spacing:0.08em;text-transform:uppercase;">PlanIt</span>
        <h1 style="margin:12px 0 0;font-size:22px;font-weight:800;color:#FFFFFF;">Team Collaboration Invite</h1>
      </div>
      <div style="padding:24px;font-size:14px;line-height:1.6;color:#171717;">
        <p>Hi there,</p>
        <p><strong>${safeInviter}</strong> has invited you to join the project <strong>${safeProject}</strong> on PlanIt.</p>
        <p>Join your team to organize tasks, collaborate and achieve milestones together.</p>
        <p style="margin:24px 0;">
          <a href="${safeUrl}" style="display:inline-block;background:#2563EB;color:#FFFFFF;text-decoration:none;font-weight:700;padding:12px 24px;border-radius:999px;border:2px solid #171717;">Accept Invitation</a>
        </p>
        <p style="font-size:13px;color:#525252;">This invitation expires in <strong>48 hours</strong>.</p>
        <p style="font-size:12px;color:#525252;word-break:break-all;">Or copy this link into your browser:<br/>${safeUrl}</p>
      </div>
      <div style="padding:16px 24px;background:#F5F5F0;font-size:12px;color:#737373;border-top:1px solid #E5E7EB;">
        If you were not expecting this invitation, you can safely ignore this email. — The PlanIt Team
      </div>
    </div>
  </div>`

  const text = `Hi there,\n\n${inviterName || 'A teammate'} has invited you to join the project ${projectName} on PlanIt.\n\nJoin your team to organize tasks, collaborate and achieve milestones together.\n\nAccept Invitation: ${inviteUrl}\n\nThis invitation expires in 48 hours.\n\nIf you were not expecting this invitation, you can safely ignore this email.\n\nThe PlanIt Team`

  return { subject, html, text }
}
