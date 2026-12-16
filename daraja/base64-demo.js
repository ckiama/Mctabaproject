// base64-demo.js
require('dotenv').config();

const key = process.env.MPESA_CONSUMER_KEY || 'myConsumerKey';
const secret = process.env.MPESA_CONSUMER_SECRET || 'myConsumerSecret';

// Combine with a colon separator
const combined = `${key}:${secret}`;

// Encode to Base64
const encoded = Buffer.from(combined).toString('base64');

console.log('--- Daraja Base64 Demo ---');
console.log('Consumer Key:   ', key);
console.log('Consumer Secret:', secret);
console.log('Combined:       ', combined);
console.log('Base64 Encoded: ', encoded);
console.log('\nAuthorization Header to send:');
console.log(`Authorization: Basic ${encoded}`);
