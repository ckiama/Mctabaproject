// server/utils/token.js
const crypto = require('crypto');

function generateResetToken() {
  // Generate a random 32-byte token
  const token = crypto.randomBytes(32).toString('hex');

  // Hash it for database storage (never store raw tokens)
  const hashedToken = crypto.createHash('sha256').update(token).digest('hex');

  // Token expires in 1 hour
  const expiresAt = new Date(Date.now() + 60 * 60 * 1000);

  return { token, hashedToken, expiresAt };
}

function hashToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

module.exports = { generateResetToken, hashToken };
