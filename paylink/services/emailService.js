const { Resend } = require('resend');
const nodemailer = require('nodemailer');

/**
 * Send a transactional email via Resend (preferred) or Nodemailer fallback.
 * Safely skips when no email provider credentials are configured.
 */
async function sendEmail({ to, subject, html, text }) {
  if (!to) {
    return { skipped: true, reason: 'missing_recipient' };
  }

  const resendApiKey = process.env.RESEND_API_KEY;
  if (resendApiKey) {
    const resend = new Resend(resendApiKey);
    const from = process.env.RESEND_FROM_EMAIL || 'PayLink <onboarding@resend.dev>';
    const { data, error } = await resend.emails.send({
      from,
      to,
      subject,
      html,
      text,
    });

    if (error) {
      throw new Error(error.message || 'Resend email failed');
    }

    return { skipped: false, provider: 'resend', id: data?.id };
  }

  const emailUser = process.env.EMAIL_USER;
  const emailPass = process.env.EMAIL_APP_PASSWORD;
  if (emailUser && emailPass) {
    const transporter = nodemailer.createTransport({
      service: process.env.EMAIL_SERVICE || 'gmail',
      auth: { user: emailUser, pass: emailPass },
    });

    const info = await transporter.sendMail({
      from: `"PayLink" <${emailUser}>`,
      to,
      subject,
      html,
      text,
    });

    return { skipped: false, provider: 'nodemailer', id: info.messageId };
  }

  return { skipped: true, reason: 'email_not_configured' };
}

module.exports = {
  sendEmail,
};
