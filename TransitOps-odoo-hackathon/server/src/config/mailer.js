/**
 * config/mailer.js
 * Nodemailer transporter + email sending utilities.
 * Used for: Password Reset, Account Notifications, Alerts.
 */

import nodemailer from 'nodemailer';
import logger from './logger.js';

const {
  SMTP_HOST,
  SMTP_PORT = '587',
  SMTP_SECURE = 'false',
  SMTP_USER,
  SMTP_PASS,
  MAIL_FROM = 'Fleet Management <no-reply@fleet.com>',
  NODE_ENV,
} = process.env;

// ── Transporter ───────────────────────────────────────────────
const createTransporter = () => {
  if (NODE_ENV === 'test') {
    // In test env use ethereal (no actual emails sent)
    return nodemailer.createTransport({ jsonTransport: true });
  }

  return nodemailer.createTransport({
    host: SMTP_HOST,
    port: parseInt(SMTP_PORT, 10),
    secure: SMTP_SECURE === 'true',
    auth: {
      user: SMTP_USER,
      pass: SMTP_PASS,
    },
    pool: true,
    maxConnections: 5,
    maxMessages: 100,
    rateLimit: 10, // max 10 messages per second
  });
};

const transporter = createTransporter();

/**
 * Verify SMTP connection on startup.
 */
export const verifyMailer = async () => {
  if (NODE_ENV === 'test') { return; }
  try {
    await transporter.verify();
    logger.info('✅ SMTP Mailer connected');
  } catch (err) {
    logger.warn({ err }, '⚠️  SMTP Mailer connection failed – emails will not be sent');
  }
};

/**
 * Core send function.
 * @param {object} options - { to, subject, html, text }
 */
export const sendMail = async ({ to, subject, html, text }) => {
  try {
    const info = await transporter.sendMail({
      from: MAIL_FROM,
      to,
      subject,
      html,
      text,
    });
    logger.info({ messageId: info.messageId, to }, 'Email sent');
    return info;
  } catch (err) {
    logger.error({ err, to, subject }, 'Failed to send email');
    throw err;
  }
};

// ─────────────────────────────────────────────────────────────
// Pre-built Email Templates
// ─────────────────────────────────────────────────────────────

/**
 * Send password reset email with token link.
 * @param {string} to - Recipient email
 * @param {string} name - Recipient full name
 * @param {string} resetToken - Opaque reset token (UUID)
 * @param {number} expiresInMin - Minutes until expiry
 */
export const sendPasswordResetEmail = async (to, name, resetToken, expiresInMin = 30) => {
  const resetUrl = `${process.env.FRONTEND_URL}/reset-password?token=${resetToken}`;

  const html = `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8" />
      <style>
        body { font-family: Arial, sans-serif; background: #f4f4f4; margin: 0; padding: 0; }
        .container { max-width: 600px; margin: 40px auto; background: #fff; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,.1); }
        .header { background: #1a73e8; color: #fff; padding: 32px; text-align: center; }
        .header h1 { margin: 0; font-size: 24px; }
        .body { padding: 32px; color: #333; }
        .btn { display: inline-block; margin: 24px 0; padding: 14px 32px; background: #1a73e8; color: #fff; text-decoration: none; border-radius: 6px; font-weight: bold; font-size: 16px; }
        .footer { background: #f9f9f9; padding: 16px 32px; font-size: 12px; color: #888; text-align: center; border-top: 1px solid #eee; }
        .warning { color: #e53935; font-size: 13px; margin-top: 16px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>🚛 Fleet Management</h1>
          <p style="margin:8px 0 0;opacity:.85;">Password Reset Request</p>
        </div>
        <div class="body">
          <p>Hello <strong>${name}</strong>,</p>
          <p>We received a request to reset your Fleet Management account password. Click the button below to set a new password:</p>
          <a href="${resetUrl}" class="btn">Reset My Password</a>
          <p>Or copy and paste this link into your browser:</p>
          <p style="word-break:break-all;color:#1a73e8;">${resetUrl}</p>
          <p class="warning">⚠️ This link expires in <strong>${expiresInMin} minutes</strong>. If you didn't request this, please ignore this email — your account is safe.</p>
        </div>
        <div class="footer">
          &copy; ${new Date().getFullYear()} Fleet Management System. All rights reserved.<br/>
          This is an automated message. Please do not reply.
        </div>
      </div>
    </body>
    </html>
  `;

  const text = `
Hello ${name},

You requested a password reset for your Fleet Management account.

Reset your password here: ${resetUrl}

This link expires in ${expiresInMin} minutes.

If you did not request this, please ignore this email.
  `.trim();

  return sendMail({
    to,
    subject: '🔐 Reset Your Fleet Management Password',
    html,
    text,
  });
};

/**
 * Send a welcome email to a newly created user.
 * @param {string} to
 * @param {string} name
 * @param {string} tempPassword - Temporary password set by admin
 */
export const sendWelcomeEmail = async (to, name, tempPassword) => {
  const loginUrl = `${process.env.FRONTEND_URL}/login`;

  const html = `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8" />
      <style>
        body { font-family: Arial, sans-serif; background: #f4f4f4; margin: 0; padding: 0; }
        .container { max-width: 600px; margin: 40px auto; background: #fff; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,.1); }
        .header { background: #0f9d58; color: #fff; padding: 32px; text-align: center; }
        .header h1 { margin: 0; font-size: 24px; }
        .body { padding: 32px; color: #333; }
        .creds { background: #f9f9f9; border: 1px solid #e0e0e0; border-radius: 6px; padding: 16px; margin: 16px 0; font-family: monospace; }
        .btn { display: inline-block; margin: 24px 0; padding: 14px 32px; background: #0f9d58; color: #fff; text-decoration: none; border-radius: 6px; font-weight: bold; font-size: 16px; }
        .footer { background: #f9f9f9; padding: 16px 32px; font-size: 12px; color: #888; text-align: center; border-top: 1px solid #eee; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>🚛 Fleet Management</h1>
          <p style="margin:8px 0 0;opacity:.85;">Welcome to the Team!</p>
        </div>
        <div class="body">
          <p>Hello <strong>${name}</strong>,</p>
          <p>Your Fleet Management account has been created. Here are your temporary credentials:</p>
          <div class="creds">
            <strong>Email:</strong> ${to}<br/>
            <strong>Password:</strong> ${tempPassword}
          </div>
          <p>Please log in and change your password immediately.</p>
          <a href="${loginUrl}" class="btn">Log In Now</a>
        </div>
        <div class="footer">
          &copy; ${new Date().getFullYear()} Fleet Management System. All rights reserved.
        </div>
      </div>
    </body>
    </html>
  `;

  return sendMail({
    to,
    subject: '🎉 Welcome to Fleet Management System',
    html,
    text: `Hello ${name}, your account has been created. Email: ${to}, Temp Password: ${tempPassword}. Login at: ${loginUrl}`,
  });
};

/**
 * Send a system notification email.
 * @param {string} to
 * @param {string} title - Notification title
 * @param {string} message - Notification body
 * @param {string} type - 'info' | 'warning' | 'alert'
 */
export const sendNotificationEmail = async (to, title, message, type = 'info') => {
  const colorMap = {
    info: '#1a73e8',
    warning: '#f9a825',
    alert: '#e53935',
  };

  const emojiMap = {
    info: 'ℹ️',
    warning: '⚠️',
    alert: '🚨',
  };

  const color = colorMap[type] || colorMap.info;
  const emoji = emojiMap[type] || emojiMap.info;

  const html = `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8" />
      <style>
        body { font-family: Arial, sans-serif; background: #f4f4f4; margin: 0; padding: 0; }
        .container { max-width: 600px; margin: 40px auto; background: #fff; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,.1); }
        .header { background: ${color}; color: #fff; padding: 28px 32px; }
        .header h1 { margin: 0; font-size: 22px; }
        .body { padding: 32px; color: #333; line-height: 1.6; }
        .footer { background: #f9f9f9; padding: 16px 32px; font-size: 12px; color: #888; text-align: center; border-top: 1px solid #eee; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>${emoji} ${title}</h1>
        </div>
        <div class="body">
          <p>${message}</p>
          <hr style="border:none;border-top:1px solid #eee;margin:24px 0;" />
          <p style="font-size:12px;color:#888;">This notification was sent by the Fleet Management System at ${new Date().toUTCString()}.</p>
        </div>
        <div class="footer">
          &copy; ${new Date().getFullYear()} Fleet Management System.
        </div>
      </div>
    </body>
    </html>
  `;

  return sendMail({
    to,
    subject: `${emoji} Fleet Alert: ${title}`,
    html,
    text: `${title}\n\n${message}`,
  });
};

/**
 * Send maintenance due reminder.
 */
export const sendMaintenanceDueEmail = async (to, vehicleNumber, dueDate, maintenanceType) => {
  const title = `Maintenance Due: ${vehicleNumber}`;
  const message = `
    <p>This is a reminder that vehicle <strong>${vehicleNumber}</strong> has scheduled 
    <strong>${maintenanceType}</strong> maintenance due on <strong>${dueDate}</strong>.</p>
    <p>Please schedule the service at your earliest convenience to avoid vehicle downtime.</p>
  `;
  return sendMail({
    to,
    subject: `🔧 Maintenance Due Reminder – ${vehicleNumber}`,
    html: `<div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;padding:32px;">${message}</div>`,
    text: `Maintenance Due: ${vehicleNumber} requires ${maintenanceType} by ${dueDate}.`,
  });
};

export default {
  sendMail,
  sendPasswordResetEmail,
  sendWelcomeEmail,
  sendNotificationEmail,
  sendMaintenanceDueEmail,
  verifyMailer,
};
