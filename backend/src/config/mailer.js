import nodemailer from 'nodemailer'
import { env } from '../config/env.js'
import { logger } from '../config/logger.js'

let transporter = null

export function getMailerTransporter() {
  if (!env.smtpConfigured) {
    return null
  }

  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: env.SMTP_HOST,
      port: env.SMTP_PORT,
      secure: env.SMTP_PORT === 465,
      auth: {
        user: env.SMTP_USER,
        pass: env.SMTP_PASS,
      },
      tls: {
        rejectUnauthorized: true,
      },
    })
    logger.info(
      { host: env.SMTP_HOST, port: env.SMTP_PORT },
      'SMTP mailer transporter initialized'
    )
  }

  return transporter
}

export async function verifyMailerConnection() {
  if (env.EMAIL_PROVIDER === 'brevo') {
    if (!env.brevoConfigured) {
      logger.warn(
        'EMAIL_PROVIDER is set to brevo, but BREVO_API_KEY or BREVO_SENDER_EMAIL is missing'
      )
      return { ok: false, reason: 'brevo_not_configured' }
    }
    logger.info(
      { provider: 'brevo', senderEmail: env.BREVO_SENDER_EMAIL },
      'Brevo transactional email REST API configured (skipping SMTP check)'
    )
    return { ok: true, provider: 'brevo' }
  }

  const client = getMailerTransporter()
  if (!client) {
    logger.warn('SMTP is not configured; password reset emails will not be sent')
    return { ok: false, reason: 'smtp_not_configured' }
  }

  try {
    await client.verify()
    logger.info(
      { host: env.SMTP_HOST, port: env.SMTP_PORT },
      'SMTP connection verified and ready to send emails'
    )
    return { ok: true }
  } catch (err) {
    logger.error(
      {
        host: env.SMTP_HOST,
        port: env.SMTP_PORT,
        code: err.code || null,
        responseCode: err.responseCode || null,
        command: err.command || null,
        err: err.message,
      },
      'SMTP transporter verification failed'
    )
    return { ok: false, reason: 'verification_failed', code: err.code }
  }
}
