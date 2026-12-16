// password-demo.js

const shortcode = '174379';
const passkey =
  'bfb279f9aa9bdbcf158e97dd71a467cd2e0c893059b10f78e6b72ada1ed2c919';

// Generate timestamp in YYYYMMDDHHmmss format
function getTimestamp() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  const seconds = String(now.getSeconds()).padStart(2, '0');

  return `${year}${month}${day}${hours}${minutes}${seconds}`;
}

const timestamp = getTimestamp();

// Concatenate: shortcode + passkey + timestamp
const rawPassword = `${shortcode}${passkey}${timestamp}`;

// Base64 encode
const password = Buffer.from(rawPassword).toString('base64');

console.log('Timestamp:', timestamp);
console.log('Raw password string length:', rawPassword.length);
console.log('Base64 password:', password);
