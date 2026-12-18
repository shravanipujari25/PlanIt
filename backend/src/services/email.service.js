import { env } from '../config/env.js'
import { getMailerTransporter } from '../config/mailer.js'
import { logger } from '../config/logger.js'
import { buildPasswordChangedEmail } from '../templates/passwordChanged.template.js'
import { buildTeamInvitationEmail } from '../templates/teamInvitation.template.js'

const BREVO_API_URL = 'https://api.brevo.com/v3/smtp/email'
const EMAIL_REQUEST_TIMEOUT_MS = 15000

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

function wrapPlanItEmail({ heading, bodyHtml }) {
  return `
  <div style="background:#FFFEF5;padding:32px 16px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#171717;">
    <div style="max-width:520px;margin:0 auto;background:#FFFFFF;border:2px solid #171717;border-radius:24px;overflow:hidden;">
      <div style="background:#2563EB;padding:20px 24px;color:#FFFFFF;">
        <span style="display:inline-block;background:#FDE047;color:#171717;font-weight:800;font-size:11px;padding:4px 10px;border-radius:999px;letter-spacing:0.08em;text-transform:uppercase;">PlanIt</span>
        <h1 style="margin:12px 0 0;font-size:22px;font-weight:800;color:#FFFFFF;">${heading}</h1>
      </div>
      <div style="padding:24px;font-size:14px;line-height:1.6;color:#171717;">
        ${bodyHtml}
      </div>
      <div style="padding:16px 24px;background:#F5F5F0;font-size:12px;color:#737373;border-top:1px solid #E5E7EB;">
        You received this security email from PlanIt. If you didn&apos;t request this, you can safely ignore it.
      </div>
    </div>
  </div>`
}

export async function sendViaBrevo({ to, subject, html, text, contextLabel }) {
  if (!env.brevoConfigured) {
    logger.warn(
      { contextLabel },
      'Brevo is not configured; email could not be delivered'
    )
    return { delivered: false, reason: 'brevo_not_configured' }
  }

  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), EMAIL_REQUEST_TIMEOUT_MS)

  logger.info(
    {
      provider: 'brevo',
      contextLabel,
      senderEmail: env.BREVO_SENDER_EMAIL,
    },
    'Dispatching email via Brevo HTTPS REST API'
  )

  try {
    const response = await fetch(BREVO_API_URL, {
      method: 'POST',
      headers: {
        accept: 'application/json',
        'content-type': 'application/json',
        'api-key': env.BREVO_API_KEY,
      },
      body: JSON.stringify({
        sender: {
          name: env.BREVO_SENDER_NAME || 'PlanIt',
          email: env.BREVO_SENDER_EMAIL,
        },
        to: [{ email: to }],
        subject,
        htmlContent: html,
        textContent: text,
      }),
      signal: controller.signal,
    })

    const data = await response.json().catch(() => null)
    if (!response.ok) {
      logger.error(
        {
          provider: 'brevo',
          contextLabel,
          httpStatus: response.status,
          code: data?.code || null,
          err: data?.message || 'Brevo API error',
        },
        'Failed to deliver email via Brevo'
      )
      return {
        delivered: false,
        reason: 'delivery_failed',
        code: data?.code || response.status,
      }
    }

    logger.info(
      {
        provider: 'brevo',
        contextLabel,
        httpStatus: response.status,
        messageId: data?.messageId || null,
      },
      'Email sent via Brevo'
    )
    return { delivered: true, messageId: data?.messageId || null }
  } catch (err) {
    logger.error(
      {
        provider: 'brevo',
        contextLabel,
        code: err?.name === 'AbortError' ? 'ETIMEDOUT' : err?.code || null,
        err: err?.message || 'Brevo request failed',
      },
      'Brevo email request error'
    )
    return { delivered: false, reason: 'delivery_failed' }
  } finally {
    clearTimeout(timer)
  }
}

async function dispatchEmail({ to, subject, html, text, contextLabel }) {
  if (env.EMAIL_PROVIDER === 'brevo') {
    return sendViaBrevo({ to, subject, html, text, contextLabel })
  }

  const transporter = getMailerTransporter()
  if (!transporter) {
    logger.warn(
      { contextLabel },
      'SMTP is not configured; email could not be delivered'
    )
    return { delivered: false, reason: 'smtp_not_configured' }
  }

  try {
    const info = await transporter.sendMail({
      from: env.EMAIL_FROM,
      to,
      subject,
      html,
      text,
    })
    logger.info(
      {
        provider: 'smtp',
        contextLabel,
        messageId: info.messageId,
        acceptedCount: info.accepted?.length || 0,
      },
      'Email sent via SMTP'
    )
    return { delivered: true, messageId: info.messageId }
  } catch (err) {
    logger.error(
      {
        provider: 'smtp',
        contextLabel,
        code: err.code || null,
        responseCode: err.responseCode || null,
        command: err.command || null,
        err: err.message,
      },
      'Failed to send email via SMTP'
    )
    return { delivered: false, reason: 'delivery_failed', code: err.code || null }
  }
}

export async function sendPasswordResetEmail({ to, fullName, resetUrl }) {
  const safeName = escapeHtml(fullName || 'there')
  const safeUrl = escapeHtml(resetUrl)
  const expiryMins = env.PASSWORD_RESET_EXPIRY_MINUTES

  const html = wrapPlanItEmail({
    heading: 'Reset your password',
    bodyHtml: `
      <p>Hi ${safeName},</p>
      <p>We received a request to reset the password for your PlanIt account. Click the button below to choose a new passphrase. This link expires in <strong>${expiryMins} minutes</strong>.</p>
      <p style="margin:24px 0;">
        <a href="${safeUrl}" style="display:inline-block;background:#2563EB;color:#FFFFFF;text-decoration:none;font-weight:700;padding:12px 24px;border-radius:999px;border:2px solid #171717;">Reset Password</a>
      </p>
      <p style="font-size:12px;color:#525252;word-break:break-all;">Or copy this link into your browser:<br/>${safeUrl}</p>
    `,
  })

  const text = `Hi ${fullName || 'there'},\n\nReset your PlanIt password using the link below (valid for ${expiryMins} minutes):\n${resetUrl}\n\nIf you did not request this, ignore this message.`

  return dispatchEmail({
    to,
    subject: 'Reset your PlanIt password',
    html,
    text,
    contextLabel: 'password_reset',
  })
}

export async function sendPasswordChangedEmail({
  to,
  fullName,
  changedAt = new Date(),
}) {
  const firstName = (fullName || 'there').trim().split(/\s+/)[0]
  const forgotPasswordUrl = `${env.APP_URL.replace(/\/+$/, '')}/forgot-password`
  const { subject, html, text } = buildPasswordChangedEmail({
    firstName,
    changedAt,
    forgotPasswordUrl,
  })

  return dispatchEmail({
    to,
    subject,
    html,
    text,
    contextLabel: 'password_changed',
  })
}

export async function sendTeamInvitationEmail({
  to,
  inviterName,
  projectName,
  inviteUrl,
}) {
  const { subject, html, text } = buildTeamInvitationEmail({
    inviterName,
    projectName,
    inviteUrl,
  })

  return dispatchEmail({
    to,
    subject,
    html,
    text,
    contextLabel: 'team_invitation',
  })
}
