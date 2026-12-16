// server/services/emailService.js
require('dotenv').config();
const { Resend } = require('resend');

const resend = new Resend(process.env.RESEND_API_KEY);

// Use your verified domain in production
const FROM_EMAIL = process.env.FROM_EMAIL || 'PayLink <onboarding@resend.dev>';

async function sendEmail({ to, subject, html, text }) {
  try {
    const { data, error } = await resend.emails.send({
      from: FROM_EMAIL,
      to: Array.isArray(to) ? to : [to],
      subject,
      html,
      text, // Plain text fallback (important for deliverability)
    });

    if (error) {
      console.error('Email send error:', error);
      throw new Error(`Failed to send email: ${error.message}`);
    }

    console.log(`Email sent to ${to}: ${data.id}`);
    return data;
  } catch (err) {
    console.error('Email service error:', err);
    throw err;
  }
}

module.exports = { sendEmail };
