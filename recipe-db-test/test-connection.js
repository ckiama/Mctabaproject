// test-connection.js
require('dotenv').config();

console.log('Database URL loaded:', process.env.DATABASE_URL ? 'Yes' : 'No');

// Print a masked version of the URL (never log the full connection string)
const url = process.env.DATABASE_URL;
if (url) {
  const masked = url.replace(/\/\/.*:.*@/, '//****:****@');
  console.log('Connection string (masked):', masked);
}