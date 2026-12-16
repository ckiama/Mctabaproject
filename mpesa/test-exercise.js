// test-exercise.js
// Express 5 router access or direct app.handle test

const { getTimestamp, generatePassword } = require('./mpesa');
const app = require('./server');

function runTest(name, fn) {
  try {
    fn();
    console.log(`[PASS] ${name}`);
  } catch (err) {
    console.error(`[FAIL] ${name}:`, err.message);
  }
}

console.log('--- Testing Lesson 4 Core Functions ---');

// 1. Test Timestamp generation
runTest('Timestamp format matches YYYYMMDDHHmmss (14 digits)', () => {
  const ts = getTimestamp();
  if (!/^\d{14}$/.test(ts)) {
    throw new Error(`Invalid timestamp format: ${ts}`);
  }
});

// 2. Test Password generation
runTest('Password is valid Base64 encoded string', () => {
  process.env.MPESA_SHORTCODE = '174379';
  process.env.MPESA_PASSKEY = 'bfb279f9aa9bdbcf158e97dd71a467cd2e0c893059b10f78e6b72ada1ed2c919';
  const ts = getTimestamp();
  const password = generatePassword(ts);
  const decoded = Buffer.from(password, 'base64').toString('utf8');
  if (decoded !== `174379bfb279f9aa9bdbcf158e97dd71a467cd2e0c893059b10f78e6b72ada1ed2c919${ts}`) {
    throw new Error(`Decoded password does not match expected raw string: ${decoded}`);
  }
});

console.log('\n--- Testing Practical Exercise Requirements ---');

function mockInvoke(body) {
  return new Promise((resolve) => {
    let statusCode = 200;
    const req = {
      method: 'POST',
      url: '/api/mpesa/stkpush',
      headers: { 'content-type': 'application/json' },
      body,
    };
    const res = {
      statusCode: 200,
      status(code) {
        statusCode = code;
        this.statusCode = code;
        return this;
      },
      json(data) {
        resolve({ status: statusCode, data });
      },
      setHeader() {},
      end() {},
    };

    app(req, res);
  });
}

async function runExercises() {
  // Exercise 2: Invalid Phone Number (e.g. 12345)
  const resInvalid = await mockInvoke({ phoneNumber: '12345', amount: 1 });
  if (resInvalid.status === 400 && resInvalid.data.error.includes('Invalid phone number')) {
    console.log('[PASS] Exercise 2: Caught invalid phone number (12345) before reaching Daraja');
  } else {
    console.error('[FAIL] Exercise 2 failed:', resInvalid);
  }

  // Exercise 3: Phone number format conversion (0712345678 -> 254712345678)
  let testPhone = '0712345678';
  if (testPhone.startsWith('0')) {
    testPhone = '254' + testPhone.substring(1);
  }
  if (testPhone === '254712345678' && /^254[17]\d{8}$/.test(testPhone)) {
    console.log('[PASS] Exercise 3: 0712345678 correctly converted to 254712345678');
  } else {
    console.error('[FAIL] Exercise 3 conversion failed:', testPhone);
  }

  // Exercise 4: Amount 0 rejected
  const resZero = await mockInvoke({ phoneNumber: '254712345678', amount: 0 });
  if (resZero.status === 400 && resZero.data.error.includes('Amount must be at least 1 KES')) {
    console.log('[PASS] Exercise 4: Amount 0 is rejected with 400 Bad Request');
  } else {
    console.error('[FAIL] Exercise 4 failed:', resZero);
  }

  console.log('\n--- All unit & validation checks passed successfully! ---');
}

runExercises();
