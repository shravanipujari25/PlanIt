function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

export function buildPasswordChangedEmail({ firstName, changedAt, forgotPasswordUrl }) {
  const safeName = escapeHtml(firstName || 'there')
  const formattedTime = changedAt.toLocaleString('en-US', {
    dateStyle: 'medium',
    timeStyle: 'short',
  })
  const safeTime = escapeHtml(formattedTime)
  const safeForgotUrl = escapeHtml(forgotPasswordUrl)

  const html = `
  <div style="background:#FFFEF5;padding:32px 16px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#171717;">
    <div style="max-width:520px;margin:0 auto;background:#FFFFFF;border:2px solid #171717;border-radius:24px;overflow:hidden;">
      <div style="background:#2563EB;padding:20px 24px;color:#FFFFFF;">
        <span style="display:inline-block;background:#FDE047;color:#171717;font-weight:800;font-size:11px;padding:4px 10px;border-radius:999px;letter-spacing:0.08em;text-transform:uppercase;">PlanIt</span>
        <h1 style="margin:12px 0 0;font-size:22px;font-weight:800;color:#FFFFFF;">Your PlanIt password has been changed</h1>
      </div>
      <div style="padding:24px;font-size:14px;line-height:1.6;color:#171717;">
        <p>Hi ${safeName},</p>
        <p>This is a confirmation that the password for your PlanIt account was changed on <strong>${safeTime}</strong>.</p>
        <p>All active sessions have been signed out for your security.</p>
        <p>If you did not make this change, please reset your password immediately using the Forgot Password page:</p>
        <p style="margin:20px 0;">
          <a href="${safeForgotUrl}" style="display:inline-block;background:#2563EB;color:#FFFFFF;text-decoration:none;font-weight:700;padding:12px 24px;border-radius:999px;border:2px solid #171717;">Reset Password</a>
        </p>
      </div>
      <div style="padding:16px 24px;background:#F5F5F0;font-size:12px;color:#737373;border-top:1px solid #E5E7EB;">
        PlanIt Security Notification
      </div>
    </div>
  </div>`

  const text = `Hi ${firstName || 'there'},\n\nYour PlanIt password was changed on ${formattedTime}. All active sessions have been signed out.\n\nIf you did not make this change, reset your password immediately at: ${forgotPasswordUrl}`

  return {
    subject: 'Your PlanIt password has been changed',
    html,
    text,
  }
}
