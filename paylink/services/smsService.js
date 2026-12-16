const AfricasTalking = require('africastalking');

/**
 * Normalize Kenyan phone numbers to E.164 (+254XXXXXXXXX) for Africa's Talking.
 */
function formatPhoneForAfricasTalking(phone) {
  let clean = String(phone || '').trim().replace(/\s+/g, '');
  if (!clean) return null;
  if (clean.startsWith('0')) {
    clean = '+254' + clean.slice(1);
  } else if (clean.startsWith('254')) {
    clean = '+' + clean;
  }
  return /^\+254[17]\d{8}$/.test(clean) ? clean : null;
}

/**
 * Send an SMS using Africa's Talking.
 * Safely skips when API key or valid recipient is missing.
 */
async function sendSMS({ to, message }) {
  const formattedPhone = formatPhoneForAfricasTalking(to);
  if (!formattedPhone) {
    return { skipped: true, reason: 'invalid_or_missing_recipient' };
  }

  const apiKey = process.env.AFRICASTALKING_API_KEY;
  const username = process.env.AFRICASTALKING_USERNAME || 'sandbox';

  if (!apiKey) {
    return { skipped: true, reason: 'africastalking_not_configured' };
  }

  const client = AfricasTalking({ apiKey, username });
  const sms = client.SMS;

  const options = {
    to: [formattedPhone],
    message: String(message || ''),
  };

  if (process.env.AFRICASTALKING_SENDER_ID) {
    options.from = process.env.AFRICASTALKING_SENDER_ID;
  }

  const response = await sms.send(options);
  return { skipped: false, response };
}

module.exports = {
  sendSMS,
  formatPhoneForAfricasTalking,
};
