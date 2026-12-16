// server/emails/welcomeEmail.js

function buildWelcomeEmail({ name }) {
  const firstName = name.split(' ')[0];

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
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
            <h2 style="margin: 0 0 16px; font-size: 22px; color: #1a1a1a;">Welcome, ${firstName}!</h2>
            <p style="margin: 0 0 16px; font-size: 15px; color: #444; line-height: 1.6;">
              Your PayLink account is ready. You can now create payment links and start accepting M-Pesa payments from anyone.
            </p>

            <h3 style="margin: 24px 0 12px; font-size: 16px; color: #1a1a1a;">Here is how to get started:</h3>
            <table width="100%" cellpadding="0" cellspacing="0">
              <tr>
                <td style="padding: 12px 0;">
                  <p style="margin: 0; font-size: 15px; color: #444;">
                    <strong style="color: #0066ff;">1.</strong> Log in to your dashboard
                  </p>
                </td>
              </tr>
              <tr>
                <td style="padding: 12px 0; border-top: 1px solid #f0f0f0;">
                  <p style="margin: 0; font-size: 15px; color: #444;">
                    <strong style="color: #0066ff;">2.</strong> Create your first payment link
                  </p>
                </td>
              </tr>
              <tr>
                <td style="padding: 12px 0; border-top: 1px solid #f0f0f0;">
                  <p style="margin: 0; font-size: 15px; color: #444;">
                    <strong style="color: #0066ff;">3.</strong> Share the link with your customer
                  </p>
                </td>
              </tr>
              <tr>
                <td style="padding: 12px 0; border-top: 1px solid #f0f0f0;">
                  <p style="margin: 0; font-size: 15px; color: #444;">
                    <strong style="color: #0066ff;">4.</strong> Get paid via M-Pesa instantly
                  </p>
                </td>
              </tr>
            </table>

            <div style="margin-top: 32px; text-align: center;">
              <a href="https://paylink.example.com/dashboard" style="display: inline-block; background-color: #0066ff; color: #ffffff; padding: 14px 32px; border-radius: 8px; text-decoration: none; font-weight: 600; font-size: 15px;">
                Go to Dashboard
              </a>
            </div>
          </td>
        </tr>

        <!-- Footer -->
        <tr>
          <td style="padding: 24px 32px; text-align: center; border-top: 1px solid #f0f0f0;">
            <p style="margin: 0; font-size: 13px; color: #999;">
              You received this email because you created a PayLink account.
            </p>
          </td>
        </tr>
      </table>
    </body>
    </html>
  `;

  const text = `
Welcome to PayLink, ${firstName}!

Your account is ready. Here is how to get started:

1. Log in to your dashboard
2. Create your first payment link
3. Share the link with your customer
4. Get paid via M-Pesa instantly

Go to your dashboard: https://paylink.example.com/dashboard
  `.trim();

  return { html, text };
}

module.exports = { buildWelcomeEmail };
