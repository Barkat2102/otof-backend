import nodemailer from 'nodemailer'
import logger from '../utils/logger'

const transporter = nodemailer.createTransport({
  host: 'smtp.gmail.com',
  port: 587,
  secure: false, // TLS — port 587
  auth: {
    user: process.env.SMTP_EMAIL,
    pass: process.env.SMTP_PASSWORD,
  },
  tls: {
    rejectUnauthorized: false,
  },
})

export interface WelcomeEmailData {
  name:     string
  email:    string
  mobile:   string
  password: string // plain password — sent once at account creation
}

const buildWelcomeHtml = (data: WelcomeEmailData): string => {
  const websiteUrl = process.env.WEBSITE_URL || 'http://localhost:3000'

  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>Welcome to One Team One Foundation</title>
</head>
<body style="margin:0;padding:0;background:#f1f5f9;font-family:'Segoe UI',Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f1f5f9;padding:40px 0;">
    <tr>
      <td align="center">
        <table width="560" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.08);">

          <!-- Header -->
          <tr>
            <td style="background:linear-gradient(135deg,#6366f1,#8b5cf6);padding:36px 40px;text-align:center;">
              <div style="width:52px;height:52px;background:rgba(255,255,255,0.2);border-radius:14px;display:inline-flex;align-items:center;justify-content:center;margin-bottom:16px;">
                <span style="font-size:24px;">🛡️</span>
              </div>
              <h1 style="margin:0;color:#ffffff;font-size:22px;font-weight:700;letter-spacing:-0.3px;">
                One Team One Foundation
              </h1>
              <p style="margin:6px 0 0;color:rgba(255,255,255,0.75);font-size:13px;">
                Your account has been created
              </p>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td style="padding:36px 40px;">
              <p style="margin:0 0 8px;font-size:20px;font-weight:700;color:#111827;">
                Welcome, ${data.name}! 👋
              </p>
              <p style="margin:0 0 28px;font-size:14px;color:#6b7280;line-height:1.6;">
                Your account has been successfully created by the admin. Below are your login credentials. Please keep them safe and change your password after first login.
              </p>

              <!-- Credentials Box -->
              <table width="100%" cellpadding="0" cellspacing="0"
                style="background:#f8faff;border:1px solid #e0e7ff;border-radius:12px;overflow:hidden;margin-bottom:28px;">
                <tr>
                  <td style="padding:20px 24px;">
                    <p style="margin:0 0 4px;font-size:10px;font-weight:700;color:#6366f1;text-transform:uppercase;letter-spacing:1px;">
                      Your Login Credentials
                    </p>
                  </td>
                </tr>
                ${[
                  ['👤 Full Name',      data.name],
                  ['📧 Email',          data.email],
                  ['📱 Mobile',         data.mobile],
                  ['🔑 Password',       data.password],
                ].map(([label, value]) => `
                <tr>
                  <td style="padding:10px 24px;border-top:1px solid #e0e7ff;">
                    <table width="100%" cellpadding="0" cellspacing="0">
                      <tr>
                        <td style="font-size:12px;color:#9ca3af;width:120px;">${label}</td>
                        <td style="font-size:13px;font-weight:600;color:#111827;font-family:monospace;">${value}</td>
                      </tr>
                    </table>
                  </td>
                </tr>`).join('')}
              </table>

              <!-- CTA Button -->
              <table width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td align="center">
                    <a href="${websiteUrl}"
                      style="display:inline-block;background:linear-gradient(135deg,#6366f1,#8b5cf6);color:#ffffff;text-decoration:none;font-size:14px;font-weight:600;padding:14px 36px;border-radius:10px;letter-spacing:0.2px;">
                      Go to Website →
                    </a>
                  </td>
                </tr>
              </table>

              <p style="margin:24px 0 0;font-size:12px;color:#9ca3af;text-align:center;line-height:1.6;">
                If you did not expect this email, please ignore it or contact support.<br/>
                This is an automated message — please do not reply.
              </p>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background:#f9fafb;padding:20px 40px;text-align:center;border-top:1px solid #f3f4f6;">
              <p style="margin:0;font-size:11px;color:#9ca3af;">
                © 2026 One Team One Foundation · All rights reserved
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>`
}

export const sendWelcomeEmail = async (data: WelcomeEmailData): Promise<void> => {
  await transporter.sendMail({
    from:    `"One Team One Foundation" <${process.env.SMTP_EMAIL}>`,
    to:      data.email,
    subject: `Welcome to One Team One Foundation, ${data.name}!`,
    html:    buildWelcomeHtml(data),
  })
  logger.info(`Welcome email sent to: ${data.email}`)
}
