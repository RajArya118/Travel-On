import nodemailer, { Transporter } from 'nodemailer';
import { getEnv } from '../config/env.js';

let cachedTransporter: Transporter | null = null;

function getTransporter(): Transporter | null {
  const { EMAIL_HOST, EMAIL_PORT, EMAIL_USER, EMAIL_PASSWORD } = getEnv();
  if (!EMAIL_HOST || !EMAIL_USER || !EMAIL_PASSWORD) {
    return null;
  }

  if (!cachedTransporter) {
    cachedTransporter = nodemailer.createTransport({
      host: EMAIL_HOST,
      port: EMAIL_PORT,
      secure: EMAIL_PORT === 465,
      auth: {
        user: EMAIL_USER,
        pass: EMAIL_PASSWORD
      }
    });
  }

  return cachedTransporter;
}

export async function sendPasswordResetEmail(
  recipientEmail: string,
  recipientName: string,
  rawResetToken: string
): Promise<void> {
  const { CLIENT_URL, EMAIL_FROM, NODE_ENV } = getEnv();
  const resetUrl = `${CLIENT_URL}/?page=reset-password&token=${encodeURIComponent(rawResetToken)}`;
  const transporter = getTransporter();

  if (!transporter) {
    if (NODE_ENV !== 'test') {
      console.info(
        `[EmailService] SMTP not configured; password reset dispatch skipped for ${recipientEmail}`
      );
    }
    return;
  }

  await transporter.sendMail({
    from: EMAIL_FROM,
    to: recipientEmail,
    subject: 'Reset your Wanderlust password',
    text: `Hello ${recipientName},\n\nUse the single-use link below to reset your password (valid for 20 minutes):\n${resetUrl}\n\nIf you did not request this, you can safely ignore this email.`,
    html: `
      <div style="font-family:Inter,Arial,sans-serif;max-width:520px;margin:0 auto;color:#071827;">
        <h2>Reset Your Wanderlust Password</h2>
        <p>Hello ${recipientName},</p>
        <p>Click the button below to set a new password. This link is single-use and expires in 20 minutes.</p>
        <p style="margin:24px 0;">
          <a href="${resetUrl}" style="background:#071827;color:#ffffff;padding:12px 22px;border-radius:10px;text-decoration:none;font-weight:600;">
            Reset Password
          </a>
        </p>
        <p style="font-size:12px;color:#64748b;">If you did not request this, please ignore this email.</p>
      </div>
    `
  });
}

export async function sendVerificationEmail(
  recipientEmail: string,
  recipientName: string,
  rawVerificationToken: string
): Promise<void> {
  const { CLIENT_URL, EMAIL_FROM, NODE_ENV } = getEnv();
  const verifyUrl = `${CLIENT_URL}/?page=verify-email&token=${encodeURIComponent(rawVerificationToken)}`;
  const transporter = getTransporter();

  if (!transporter) {
    if (NODE_ENV !== 'test') {
      console.info(
        `[EmailService] SMTP not configured; verification dispatch skipped for ${recipientEmail}`
      );
    }
    return;
  }

  await transporter.sendMail({
    from: EMAIL_FROM,
    to: recipientEmail,
    subject: 'Verify your Wanderlust email address',
    text: `Welcome to Wanderlust, ${recipientName}!\n\nVerify your email address using the link below (valid for 24 hours):\n${verifyUrl}`,
    html: `
      <div style="font-family:Inter,Arial,sans-serif;max-width:520px;margin:0 auto;color:#071827;">
        <h2>Verify Your Wanderlust Email</h2>
        <p>Welcome, ${recipientName}.</p>
        <p>Confirm your email address to activate full member concierge access. This link expires in 24 hours.</p>
        <p style="margin:24px 0;">
          <a href="${verifyUrl}" style="background:#087EAA;color:#ffffff;padding:12px 22px;border-radius:10px;text-decoration:none;font-weight:600;">
            Verify Email
          </a>
        </p>
      </div>
    `
  });
}
