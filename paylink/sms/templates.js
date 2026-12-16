/**
 * Format 254XXXXXXXXX phone numbers as 07XXXXXXXX / 01XXXXXXXX for concise SMS display.
 */
function formatDisplayPhone(phone) {
  const digits = String(phone || '').trim().replace(/^\+/, '');
  if (/^254[17]\d{8}$/.test(digits)) {
    return '0' + digits.slice(3);
  }
  return String(phone || '');
}

const SMS_TEMPLATES = {
  paymentReceived: ({ amount, phone, mpesaReceipt }) => {
    const formattedAmount = Number(amount || 0).toLocaleString();
    const displayPhone = formatDisplayPhone(phone);
    const receiptSuffix = mpesaReceipt ? ` Receipt: ${mpesaReceipt}.` : '';
    return `PayLink: Payment of KES ${formattedAmount} received from ${displayPhone}.${receiptSuffix}`;
  },
  paymentFailed: ({ amount, reason }) => {
    const formattedAmount = Number(amount || 0).toLocaleString();
    return `PayLink: Payment of KES ${formattedAmount} failed${reason ? `: ${reason}` : '.'}`;
  },
};

function buildSMS(templateName, data = {}) {
  const builder = SMS_TEMPLATES[templateName];
  if (!builder) {
    throw new Error(`Unknown SMS template: ${templateName}`);
  }
  return builder(data);
}

module.exports = {
  SMS_TEMPLATES,
  buildSMS,
  formatDisplayPhone,
};
