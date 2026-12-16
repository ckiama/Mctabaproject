const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const { Duplex } = require('node:stream');
const { PrismaClient } = require('@prisma/client');
const { createApp } = require('../server');
const { buildPaymentReceiptEmail } = require('../emails/paymentReceipt');
const { buildSMS } = require('../sms/templates');
const { formatPhoneForAfricasTalking } = require('../services/smsService');

const TEST_PREFIX = `ws_CO_V2_${Date.now()}_`;
const TEST_SLUG = `v2-test-${Date.now()}`;
let counter = 0;

function nextCheckoutId() {
  counter += 1;
  return `${TEST_PREFIX}${counter}`;
}

function invokeApp(app, method, url, body) {
  return new Promise((resolve, reject) => {
    const payload = body !== undefined ? Buffer.from(JSON.stringify(body)) : null;
    const socket = new Duplex({
      read() {},
      write(_chunk, _encoding, cb) {
        cb();
      },
    });
    socket.remoteAddress = '127.0.0.1';

    const req = new http.IncomingMessage(socket);
    req.method = method;
    req.url = url;
    req.headers = { host: 'localhost' };
    if (payload) {
      req.headers['content-type'] = 'application/json';
      req.headers['content-length'] = String(payload.length);
    }

    const res = new http.ServerResponse(req);
    const chunks = [];
    const origWrite = res.write.bind(res);
    const origEnd = res.end.bind(res);

    res.write = (chunk, encoding, cb) => {
      if (chunk) chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk, encoding));
      return origWrite(chunk, encoding, cb);
    };
    res.end = (chunk, encoding, cb) => {
      if (chunk) chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk, encoding));
      const raw = Buffer.concat(chunks).toString('utf8');
      let json = null;
      try {
        json = raw ? JSON.parse(raw) : null;
      } catch {
        json = null;
      }
      resolve({ status: res.statusCode, body: json, raw });
      return origEnd(chunk, encoding, cb);
    };

    res.on('error', reject);
    app.handle(req, res, (err) => {
      if (err) reject(err);
    });

    if (payload) req.push(payload);
    req.push(null);
  });
}

async function pollUntil(fn, timeoutMs = 2000, intervalMs = 25) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    const result = await fn();
    if (result) return result;
    await new Promise((r) => setTimeout(r, intervalMs));
  }
  throw new Error('Timed out waiting for async processing');
}

test('PayLink v2 templates: email receipt and SMS formatting', () => {
  const { html, text } = buildPaymentReceiptEmail({
    payerName: 'Clare',
    amount: 2500,
    merchantName: 'Mctaba <Shop>',
    description: 'Course Fee',
    transactionId: 'tx_123',
    mpesaReceiptNumber: 'SHK999',
    paidAt: new Date('2026-12-01T12:00:00Z'),
  });

  assert.ok(html.includes('KES 2,500'));
  assert.ok(html.includes('SHK999'));
  assert.ok(html.includes('Mctaba &lt;Shop&gt;'));
  assert.ok(text.includes('KES 2,500'));
  assert.ok(text.includes('SHK999'));

  const sms = buildSMS('paymentReceived', {
    amount: 2500,
    phone: '254712345678',
    mpesaReceipt: 'SHK999',
  });
  assert.equal(sms, 'PayLink: Payment of KES 2,500 received from 0712345678. Receipt: SHK999.');

  assert.equal(formatPhoneForAfricasTalking('0712345678'), '+254712345678');
  assert.equal(formatPhoneForAfricasTalking('254712345678'), '+254712345678');
  assert.equal(formatPhoneForAfricasTalking('invalid'), null);
});

test('PayLink v2 end-to-end: email receipt, SMS, notifications, and analytics', async (t) => {
  const prisma = new PrismaClient();
  const sentEmails = [];
  const sentSMS = [];
  const prevMerchantPhone = process.env.MERCHANT_PHONE;
  process.env.MERCHANT_PHONE = '0712345678';

  const { app, io, server } = createApp({
    prisma,
    initiateSTKPush: async () => ({
      MerchantRequestID: `29115-V2-${counter + 1}`,
      CheckoutRequestID: nextCheckoutId(),
      ResponseCode: '0',
      ResponseDescription: 'Success',
      CustomerMessage: 'Success',
    }),
    sendEmail: async (payload) => {
      sentEmails.push(payload);
      return { skipped: false, id: 'email_1' };
    },
    sendSMS: async (payload) => {
      sentSMS.push(payload);
      return { skipped: false };
    },
  });

  t.after(async () => {
    if (prevMerchantPhone === undefined) {
      delete process.env.MERCHANT_PHONE;
    } else {
      process.env.MERCHANT_PHONE = prevMerchantPhone;
    }
    await prisma.notification.deleteMany({
      where: { userId: 'default-merchant' },
    });
    await prisma.payment.deleteMany({
      where: { checkoutRequestId: { startsWith: TEST_PREFIX } },
    });
    await prisma.paymentLink.deleteMany({
      where: { slug: TEST_SLUG },
    });
    io.close();
    server.close();
    await prisma.$disconnect();
  });

  await invokeApp(app, 'POST', '/api/links', {
    amount: 2500,
    description: 'PayLink v2 Course',
    slug: TEST_SLUG,
    merchantName: 'Mctaba Academy',
  });

  const stkRes = await invokeApp(app, 'POST', '/api/mpesa/stkpush', {
    phoneNumber: '0712345678',
    email: 'payer@example.com',
    amount: 2500,
    linkSlug: TEST_SLUG,
  });
  assert.equal(stkRes.status, 200);
  const { paymentId, checkoutRequestId } = stkRes.body.data;

  // Trigger successful M-Pesa callback
  const cbRes = await invokeApp(app, 'POST', '/api/mpesa/callback', {
    Body: {
      stkCallback: {
        CheckoutRequestID: checkoutRequestId,
        ResultCode: 0,
        ResultDesc: 'Success',
        CallbackMetadata: {
          Item: [
            { Name: 'Amount', Value: 2500 },
            { Name: 'MpesaReceiptNumber', Value: 'V2RCPT01' },
            { Name: 'TransactionDate', Value: 20261201210000 },
            { Name: 'PhoneNumber', Value: 254712345678 },
          ],
        },
      },
    },
  });
  assert.equal(cbRes.status, 200);

  await pollUntil(async () => {
    const r = await invokeApp(app, 'GET', `/api/payments/${paymentId}`);
    return r.body.data?.status === 'completed' ? r.body.data : null;
  });

  assert.equal(sentEmails.length, 1);
  assert.equal(sentEmails[0].to, 'payer@example.com');
  assert.ok(sentEmails[0].html.includes('V2RCPT01'));

  assert.equal(sentSMS.length, 1);
  assert.equal(sentSMS[0].to, '0712345678');
  assert.ok(sentSMS[0].message.includes('KES 2,500'));

  // Check notifications endpoint & mark as read
  const notifRes = await invokeApp(app, 'GET', '/api/notifications');
  assert.equal(notifRes.status, 200);
  assert.ok(notifRes.body.unreadCount >= 1);
  const firstNotif = notifRes.body.notifications[0];
  assert.equal(firstNotif.type, 'payment_received');

  const readRes = await invokeApp(app, 'PATCH', `/api/notifications/${firstNotif.id}/read`);
  assert.equal(readRes.status, 200);
  assert.equal(readRes.body.notification.read, true);

  // Check analytics endpoint
  const analyticsRes = await invokeApp(app, 'GET', '/api/analytics');
  assert.equal(analyticsRes.status, 200);
  assert.ok(analyticsRes.body.totalReceived >= 2500);
  assert.ok(analyticsRes.body.totalPayments >= 1);
  assert.equal(analyticsRes.body.chartData.length, 7);
});
