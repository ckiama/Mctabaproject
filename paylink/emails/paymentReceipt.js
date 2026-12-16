function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Build HTML and plain-text payment receipt email content.
 */
function buildPaymentReceiptEmail({
  payerName = 'Customer',
  amount,
  merchantName = 'PayLink Merchant',
  description = 'Payment',
  transactionId,
  mpesaReceiptNumber,
  paidAt = new Date(),
}) {
  const formattedAmount = `KES ${Number(amount || 0).toLocaleString()}`;
  const formattedDate = new Date(paidAt).toLocaleString('en-KE', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
  const safePayer = escapeHtml(payerName || 'Customer');
  const safeMerchant = escapeHtml(merchantName || 'PayLink Merchant');
  const safeDescription = escapeHtml(description || 'Payment');
  const safeReceipt = escapeHtml(mpesaReceiptNumber || 'Confirmed');
  const safeTxId = escapeHtml(transactionId || 'N/A');
  const safeDate = escapeHtml(formattedDate);

  const html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Payment Receipt - ${formattedAmount}</title>
</head>
<body style="margin:0;padding:0;background-color:#f3f4f6;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#111827;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:520px;background-color:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 4px 16px rgba(0,0,0,0.06);">
          <tr>
            <td style="background-color:#16a34a;padding:28px 32px;text-align:center;color:#ffffff;">
              <div style="font-size:12px;letter-spacing:1.2px;text-transform:uppercase;opacity:0.9;font-weight:600;">PayLink Receipt</div>
              <div style="font-size:32px;font-weight:800;margin-top:8px;">${escapeHtml(formattedAmount)}</div>
              <div style="font-size:14px;margin-top:6px;opacity:0.95;">Payment Confirmed</div>
            </td>
          </tr>
          <tr>
            <td style="padding:28px 32px;">
              <p style="margin:0 0 16px;font-size:15px;color:#374151;">
                Hi ${safePayer}, thank you for your payment to <strong>${safeMerchant}</strong>.
              </p>
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-top:1px solid #e5e7eb;border-bottom:1px solid #e5e7eb;margin:20px 0;">
                <tr>
                  <td style="padding:12px 0;font-size:14px;color:#6b7280;border-bottom:1px solid #f3f4f6;">Merchant</td>
                  <td style="padding:12px 0;font-size:14px;font-weight:600;color:#111827;text-align:right;border-bottom:1px solid #f3f4f6;">${safeMerchant}</td>
                </tr>
                <tr>
                  <td style="padding:12px 0;font-size:14px;color:#6b7280;border-bottom:1px solid #f3f4f6;">Description</td>
                  <td style="padding:12px 0;font-size:14px;font-weight:600;color:#111827;text-align:right;border-bottom:1px solid #f3f4f6;">${safeDescription}</td>
                </tr>
                <tr>
                  <td style="padding:12px 0;font-size:14px;color:#6b7280;border-bottom:1px solid #f3f4f6;">Amount Paid</td>
                  <td style="padding:12px 0;font-size:14px;font-weight:700;color:#16a34a;text-align:right;border-bottom:1px solid #f3f4f6;">${escapeHtml(formattedAmount)}</td>
                </tr>
                <tr>
                  <td style="padding:12px 0;font-size:14px;color:#6b7280;border-bottom:1px solid #f3f4f6;">M-Pesa Receipt</td>
                  <td style="padding:12px 0;font-size:14px;font-family:monospace;font-weight:700;color:#111827;text-align:right;border-bottom:1px solid #f3f4f6;">${safeReceipt}</td>
                </tr>
                <tr>
                  <td style="padding:12px 0;font-size:14px;color:#6b7280;border-bottom:1px solid #f3f4f6;">Transaction ID</td>
                  <td style="padding:12px 0;font-size:13px;font-family:monospace;color:#374151;text-align:right;border-bottom:1px solid #f3f4f6;">${safeTxId}</td>
                </tr>
                <tr>
                  <td style="padding:12px 0;font-size:14px;color:#6b7280;">Date</td>
                  <td style="padding:12px 0;font-size:14px;color:#111827;text-align:right;">${safeDate}</td>
                </tr>
              </table>
              <p style="margin:0;font-size:12px;color:#9ca3af;text-align:center;">
                Keep this email for your records. Powered by PayLink.
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`.trim();

  const text = [
    `PayLink Payment Receipt`,
    `-----------------------`,
    `Hi ${payerName || 'Customer'},`,
    `Your payment to ${merchantName || 'PayLink Merchant'} has been confirmed.`,
    ``,
    `Amount: ${formattedAmount}`,
    `Description: ${description || 'Payment'}`,
    `M-Pesa Receipt: ${mpesaReceiptNumber || 'Confirmed'}`,
    `Transaction ID: ${transactionId || 'N/A'}`,
    `Date: ${formattedDate}`,
  ].join('\n');

  return { html, text };
}

module.exports = {
  buildPaymentReceiptEmail,
};
