const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const { Duplex } = require('node:stream');
const { PrismaClient } = require('@prisma/client');
const { createApp } = require('../server');

const TEST_PREFIX = `ws_CO_CHK_${Date.now()}_`;
const TEST_SLUG = `chk-test-${Date.now()}`;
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

test('PayLink v2 Checklist: real-time payment-status & notification events (success and failure)', async (t) => {
  const prisma = new PrismaClient();
  const { app, io, server } = createApp({
    prisma,
    initiateSTKPush: async () => ({
      MerchantRequestID: `29115-CHK-${counter + 1}`,
      CheckoutRequestID: nextCheckoutId(),
      ResponseCode: '0',
      ResponseDescription: 'Success',
      CustomerMessage: 'Success',
    }),
    sendEmail: async () => ({ skipped: false, id: 'email_chk' }),
    sendSMS: async () => ({ skipped: false }),
  });

  t.after(async () => {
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

  const linkRes = await invokeApp(app, 'POST', '/api/links', {
    amount: 1500,
    description: 'WebSocket Checklist Test',
    slug: TEST_SLUG,
    merchantName: 'Mctaba Store',
  });
  assert.equal(linkRes.status, 200);
  const linkId = linkRes.body.data.id;

  // Register simulated payer & merchant socket IDs in app maps
  const payerSockets = app.get('payerSockets');
  const merchantSockets = app.get('merchantSockets');
  payerSockets.set(linkId, 'payer-socket-1');
  merchantSockets.set('default-merchant', 'merchant-socket-1');

  // Spy on io.to(socketId).emit(event, data)
  const emitted = [];
  const origTo = io.to.bind(io);
  function wrapOperator(op, targets) {
    const origEmit = op.emit.bind(op);
    const origOpTo = op.to.bind(op);
    op.emit = (event, data) => {
      for (const targetId of targets) {
        emitted.push({ targetId, event, data });
      }
      return origEmit(event, data);
    };
    op.to = (nextTarget) => wrapOperator(origOpTo(nextTarget), [...targets, nextTarget]);
    return op;
  }
  io.to = (targetId) => wrapOperator(origTo(targetId), [targetId]);

  // 1. Successful STK Push + Callback -> payment-status: completed + notification: payment_received
  const stk1 = await invokeApp(app, 'POST', '/api/mpesa/stkpush', {
    phoneNumber: '0712345678',
    email: 'payer@example.com',
    amount: 1500,
    linkSlug: TEST_SLUG,
  });
  assert.equal(stk1.status, 200);

  await invokeApp(app, 'POST', '/api/mpesa/callback', {
    Body: {
      stkCallback: {
        CheckoutRequestID: stk1.body.data.checkoutRequestId,
        ResultCode: 0,
        ResultDesc: 'Success',
        CallbackMetadata: {
          Item: [
            { Name: 'Amount', Value: 1500 },
            { Name: 'MpesaReceiptNumber', Value: 'CHK12345' },
            { Name: 'TransactionDate', Value: 20261203190000 },
            { Name: 'PhoneNumber', Value: 254712345678 },
          ],
        },
      },
    },
  });

  await new Promise((r) => setTimeout(r, 150));

  const payerSuccess = emitted.find(
    (e) =>
      (e.targetId === 'payer-socket-1' || e.targetId === `payer:${linkId}`) &&
      e.event === 'payment-status' &&
      e.data.status === 'completed'
  );
  assert.ok(payerSuccess, 'Expected payer socket to receive payment-status completed');
  assert.equal(payerSuccess.data.mpesaReceiptNumber, 'CHK12345');
  assert.equal(payerSuccess.data.amount, 1500);

  const merchantSuccess = emitted.find(
    (e) =>
      (e.targetId === 'merchant-socket-1' || e.targetId === 'merchant:default-merchant') &&
      e.event === 'notification'
  );
  assert.ok(merchantSuccess, 'Expected merchant socket to receive notification');
  assert.equal(merchantSuccess.data.type, 'payment_received');

  // 2. Failed STK Push + Callback -> payment-status: failed + notification: payment_failed
  const stk2 = await invokeApp(app, 'POST', '/api/mpesa/stkpush', {
    phoneNumber: '0712345678',
    amount: 1500,
    linkSlug: TEST_SLUG,
  });
  assert.equal(stk2.status, 200);

  await invokeApp(app, 'POST', '/api/mpesa/callback', {
    Body: {
      stkCallback: {
        CheckoutRequestID: stk2.body.data.checkoutRequestId,
        ResultCode: 1,
        ResultDesc: 'The balance is insufficient for the transaction.',
      },
    },
  });

  await new Promise((r) => setTimeout(r, 150));

  const payerFail = emitted.find(
    (e) =>
      (e.targetId === 'payer-socket-1' || e.targetId === `payer:${linkId}`) &&
      e.event === 'payment-status' &&
      e.data.status === 'failed'
  );
  assert.ok(payerFail, 'Expected payer socket to receive payment-status failed');
  assert.match(payerFail.data.reason, /insufficient/i);

  const merchantFail = emitted.find(
    (e) =>
      (e.targetId === 'merchant-socket-1' || e.targetId === 'merchant:default-merchant') &&
      e.event === 'notification' &&
      e.data.type === 'payment_failed'
  );
  assert.ok(merchantFail, 'Expected merchant socket to receive payment_failed notification');
});

test('PayLink v2 Checklist: graceful failure when email or SMS throws', async (t) => {
  const prisma = new PrismaClient();
  const { app, io, server } = createApp({
    prisma,
    initiateSTKPush: async () => ({
      MerchantRequestID: `29115-CHK-${counter + 1}`,
      CheckoutRequestID: nextCheckoutId(),
      ResponseCode: '0',
      ResponseDescription: 'Success',
      CustomerMessage: 'Success',
    }),
    sendEmail: async () => {
      throw new Error('Resend API down');
    },
    sendSMS: async () => {
      throw new Error('AfricasTalking timeout');
    },
  });

  t.after(async () => {
    await prisma.notification.deleteMany({
      where: { userId: 'default-merchant' },
    });
    await prisma.payment.deleteMany({
      where: { checkoutRequestId: { startsWith: TEST_PREFIX } },
    });
    await prisma.paymentLink.deleteMany({
      where: { slug: `${TEST_SLUG}-graceful` },
    });
    io.close();
    server.close();
    await prisma.$disconnect();
  });

  await invokeApp(app, 'POST', '/api/links', {
    amount: 500,
    description: 'Graceful Failure Test',
    slug: `${TEST_SLUG}-graceful`,
    merchantName: 'Mctaba Store',
  });

  const stk = await invokeApp(app, 'POST', '/api/mpesa/stkpush', {
    phoneNumber: '0712345678',
    email: 'payer@example.com',
    amount: 500,
    linkSlug: `${TEST_SLUG}-graceful`,
  });

  const cb = await invokeApp(app, 'POST', '/api/mpesa/callback', {
    Body: {
      stkCallback: {
        CheckoutRequestID: stk.body.data.checkoutRequestId,
        ResultCode: 0,
        ResultDesc: 'Success',
        CallbackMetadata: {
          Item: [
            { Name: 'Amount', Value: 500 },
            { Name: 'MpesaReceiptNumber', Value: 'GRACE01' },
            { Name: 'TransactionDate', Value: 20261203190500 },
            { Name: 'PhoneNumber', Value: 254712345678 },
          ],
        },
      },
    },
  });
  assert.equal(cb.status, 200);

  await new Promise((r) => setTimeout(r, 150));

  const paymentRes = await invokeApp(app, 'GET', `/api/payments/${stk.body.data.paymentId}`);
  assert.equal(paymentRes.body.data.status, 'completed');

  const notifRes = await invokeApp(app, 'GET', '/api/notifications');
  assert.ok(notifRes.body.unreadCount >= 1);
});
