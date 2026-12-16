// server/emails/paymentReceipt.js

function buildPaymentReceiptEmail({
  payerName,
  amount,
  merchantName,
  description,
  transactionId,
  mpesaReceiptNumber,
  paidAt,
}) {
  const formattedAmount = `KES ${Number(amount).toLocaleString()}`;
  const formattedDate = new Date(paidAt).toLocaleDateString('en-KE', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Africa/Nairobi',
  });

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Payment Receipt</title>
    </head>
    <body style="margin: 0; padding: 0; background-color: #f5f5f5; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
      <table width="100%" cellpadding="0" cellspacing="0" style="max-width: 600px; margin: 0 auto; background-color: #ffffff;">
        <!-- Header -->
        <tr>
          <td style="background-color: #1a1a2e; padding: 32px; text-align: center;">
            <h1 style="color: #ffffff; margin: 0; font-size: 24px;">PayLink</h1>
          </td>
        </tr>

        <!-- Success Badge -->
        <tr>
          <td style="padding: 32px 32px 16px; text-align: center;">
            <div style="display: inline-block; background-color: #dcfce7; color: #166534; padding: 8px 20px; border-radius: 20px; font-size: 14px; font-weight: 600;">
              Payment Successful
            </div>
          </td>
        </tr>

        <!-- Amount -->
        <tr>
          <td style="padding: 16px 32px; text-align: center;">
            <p style="margin: 0; font-size: 36px; font-weight: 700; color: #1a1a1a;">${formattedAmount}</p>
            <p style="margin: 8px 0 0; font-size: 14px; color: #666;">${description || 'Payment'}</p>
          </td>
        </tr>

        <!-- Details -->
        <tr>
          <td style="padding: 24px 32px;">
            <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f9fafb; border-radius: 8px; padding: 20px;">
              <tr>
                <td style="padding: 8px 20px;">
                  <p style="margin: 0; font-size: 13px; color: #888;">Paid to</p>
                  <p style="margin: 4px 0 0; font-size: 15px; color: #1a1a1a; font-weight: 500;">${merchantName}</p>
                </td>
              </tr>
              <tr>
                <td style="padding: 8px 20px; border-top: 1px solid #e5e7eb;">
                  <p style="margin: 0; font-size: 13px; color: #888;">Transaction ID</p>
                  <p style="margin: 4px 0 0; font-size: 15px; color: #1a1a1a; font-weight: 500;">${transactionId}</p>
                </td>
              </tr>
              <tr>
                <td style="padding: 8px 20px; border-top: 1px solid #e5e7eb;">
                  <p style="margin: 0; font-size: 13px; color: #888;">M-Pesa Receipt</p>
                  <p style="margin: 4px 0 0; font-size: 15px; color: #1a1a1a; font-weight: 500;">${mpesaReceiptNumber}</p>
                </td>
              </tr>
              <tr>
                <td style="padding: 8px 20px; border-top: 1px solid #e5e7eb;">
                  <p style="margin: 0; font-size: 13px; color: #888;">Date</p>
                  <p style="margin: 4px 0 0; font-size: 15px; color: #1a1a1a; font-weight: 500;">${formattedDate}</p>
                </td>
              </tr>
            </table>
          </td>
        </tr>

        <!-- Footer -->
        <tr>
          <td style="padding: 24px 32px; text-align: center; border-top: 1px solid #f0f0f0;">
            <p style="margin: 0; font-size: 13px; color: #999;">
              This is an automated receipt from PayLink.
              <br>If you did not make this payment, please contact support.
            </p>
          </td>
        </tr>
      </table>
    </body>
    </html>
  `;

  const text = `
Payment Receipt - PayLink

Payment Successful
Amount: ${formattedAmount}
${description ? `Description: ${description}` : ''}
Paid to: ${merchantName}
Transaction ID: ${transactionId}
M-Pesa Receipt: ${mpesaReceiptNumber}
Date: ${formattedDate}

This is an automated receipt from PayLink.
  `.trim();

  return { html, text };
}

module.exports = { buildPaymentReceiptEmail };
