// server/emails/passwordReset.js

function buildPasswordResetEmail({ name, resetUrl }) {
  const firstName = name ? name.split(' ')[0] : 'there';

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Reset Your Password</title>
    </head>
    <body style="margin: 0; padding: 0; background-color: #f5f5f5; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
      <table width="100%" cellpadding="0" cellspacing="0" style="max-width: 600px; margin: 0 auto; background-color: #ffffff;">
        <!-- Header -->
        <tr>
          <td style="background-color: #1a1a2e; padding: 32px; text-align: center;">
            <h1 style="color: #ffffff; margin: 0; font-size: 24px;">PayLink</h1>
          </td>
        </tr>

        <!-- Content -->
        <tr>
          <td style="padding: 32px;">
            <h2 style="margin: 0 0 16px; font-size: 20px; color: #1a1a1a;">Reset Your Password</h2>
            <p style="margin: 0 0 16px; font-size: 15px; color: #444; line-height: 1.6;">
              Hi ${firstName}, we received a request to reset your password. Click the button below to choose a new password.
            </p>

            <div style="margin: 32px 0; text-align: center;">
              <a href="${resetUrl}" style="display: inline-block; background-color: #0066ff; color: #ffffff; padding: 14px 32px; border-radius: 8px; text-decoration: none; font-weight: 600; font-size: 15px;">
                Reset Password
              </a>
            </div>

            <p style="margin: 0 0 8px; font-size: 14px; color: #666; line-height: 1.6;">
              This link expires in <strong>1 hour</strong>. If you did not request a password reset, you can safely ignore this email.
            </p>

            <p style="margin: 16px 0 0; font-size: 13px; color: #999; line-height: 1.5;">
              If the button does not work, copy and paste this URL into your browser:
              <br>
              <a href="${resetUrl}" style="color: #0066ff; word-break: break-all;">${resetUrl}</a>
            </p>
          </td>
        </tr>

        <!-- Footer -->
        <tr>
          <td style="padding: 24px 32px; text-align: center; border-top: 1px solid #f0f0f0;">
            <p style="margin: 0; font-size: 13px; color: #999;">
              You received this email because a password reset was requested for your PayLink account.
            </p>
          </td>
        </tr>
      </table>
    </body>
    </html>
  `;

  const text = `
Reset Your Password

Hi ${firstName}, we received a request to reset your password.

Click this link to reset your password:
${resetUrl}

This link expires in 1 hour. If you did not request this, ignore this email.
  `.trim();

  return { html, text };
}

module.exports = { buildPasswordResetEmail };
