const path = require('path');
const fs = require('fs');
const http = require('http');
const express = require('express');
const cors = require('cors');
const QRCode = require('qrcode');
const { Server } = require('socket.io');
const { PrismaClient } = require('@prisma/client');
require('dotenv').config();

const { initiateSTKPush } = require('./mpesa');
const { sendPaymentNotification } = require('./email');
const { sendEmail } = require('./services/emailService');
const { buildPaymentReceiptEmail } = require('./emails/paymentReceipt');
const { sendSMS } = require('./services/smsService');
const { buildSMS, formatDisplayPhone } = require('./sms/templates');
const { createNotificationService } = require('./services/notificationService');
const { createAnalyticsRouter } = require('./routes/analytics');
const { createNotificationsRouter } = require('./routes/notifications');

/**
 * Extract a named value from Safaricom CallbackMetadata.Item array.
 */
function getCallbackValue(metadata, name) {
  if (!metadata || !Array.isArray(metadata.Item)) {
    return null;
  }
  const item = metadata.Item.find((entry) => entry.Name === name);
  return item && item.Value !== undefined ? item.Value : null;
}

/**
 * Normalize Kenyan phone numbers (07..., 01..., +254...) to 254XXXXXXXXX.
 * Returns null when invalid.
 */
function formatPhoneNumber(phoneNumber) {
  let formatted = String(phoneNumber || '').trim();
  if (formatted.startsWith('0')) {
    formatted = '254' + formatted.substring(1);
  }
  if (formatted.startsWith('+')) {
    formatted = formatted.substring(1);
  }
  return /^254[17]\d{8}$/.test(formatted) ? formatted : null;
}

/**
 * Generate a random alphanumeric lowercase slug.
 */
function generateRandomSlug(length = 8) {
  const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
  let slug = '';
  for (let i = 0; i < length; i++) {
    slug += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return slug;
}

/**
 * Normalize a user-provided slug to lowercase letters, numbers, and single dashes.
 */
function normalizeSlug(raw) {
  return String(raw || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

/**
 * Escape a single CSV field according to RFC 4180.
 */
function escapeCsvField(value) {
  const str = value === null || value === undefined ? '' : String(value);
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

/**
 * Build the Express application + Socket.IO server with optional dependency overrides for testing.
 */
function createApp(options = {}) {
  const prisma = options.prisma || new PrismaClient();
  const sendSTKPush = options.initiateSTKPush || initiateSTKPush;
  const notifyPayment = options.sendPaymentNotification || sendPaymentNotification;
  const sendTransactionalEmail = options.sendEmail || sendEmail;
  const sendSmsMessage = options.sendSMS || sendSMS;

  const app = express();
  app.use(cors());
  app.use(express.json());

  const server = http.createServer(app);
  const io = new Server(server, {
    cors: {
      origin: process.env.CLIENT_URL || process.env.APP_URL || 'http://localhost:5173',
      methods: ['GET', 'POST', 'PATCH'],
    },
  });

  // Track payer connections: { paymentKey: socketId }
  const payerSockets = new Map();
  // Track merchant connections: { userId: socketId }
  const merchantSockets = new Map();

  io.on('connection', (socket) => {
    socket.watchedKeys = new Set();

    // Payer watches a specific payment link (slug or ID) or payment ID
    socket.on('watch-payment', (paymentKey) => {
      if (!paymentKey) return;
      const key = String(paymentKey);
      payerSockets.set(key, socket.id);
      socket.watchedKeys.add(key);
      socket.join(`payer:${key}`);
      console.log(`Payer watching payment: ${key}`);
    });

    // Merchant registers for real-time notifications
    socket.on('register-merchant', (userId) => {
      const resolvedUserId = userId ? String(userId) : 'default-merchant';
      merchantSockets.set(resolvedUserId, socket.id);
      socket.userId = resolvedUserId;
      socket.join(`merchant:${resolvedUserId}`);
      console.log(`Merchant registered: ${resolvedUserId}`);
    });

    socket.on('disconnect', () => {
      for (const key of socket.watchedKeys) {
        if (payerSockets.get(key) === socket.id) {
          payerSockets.delete(key);
        }
      }
      if (socket.userId && merchantSockets.get(socket.userId) === socket.id) {
        merchantSockets.delete(socket.userId);
      }
    });
  });

  app.set('io', io);
  app.set('payerSockets', payerSockets);
  app.set('merchantSockets', merchantSockets);

  const notificationService =
    options.notificationService ||
    createNotificationService({
      prisma,
      getIO: () => io,
      merchantSockets,
    });

  // Analytics & Notification routes
  app.use('/api', createAnalyticsRouter(prisma));
  app.use('/api', createNotificationsRouter(notificationService));

  // Helper to push real-time status to payer sockets without duplicate delivery
  function emitPayerStatus(payment, payload) {
    const rooms = [];
    if (payment.id) rooms.push(`payer:${payment.id}`);
    if (payment.paymentLinkId) rooms.push(`payer:${payment.paymentLinkId}`);
    if (payment.paymentLink?.slug) rooms.push(`payer:${payment.paymentLink.slug}`);

    if (rooms.length > 0) {
      let emitter = io;
      for (const room of rooms) {
        emitter = emitter.to(room);
      }
      emitter.emit('payment-status', payload);
    }
  }

  // Health check
  app.get('/api/health', (req, res) => {
    res.json({
      status: 'ok',
      mpesa_configured:
        !!process.env.MPESA_CONSUMER_KEY && !!process.env.MPESA_CONSUMER_SECRET,
      environment: process.env.MPESA_ENV || 'not set',
    });
  });

  // Create a payment link
  app.post('/api/links', async (req, res) => {
    try {
      const { amount, description, slug, merchantName } = req.body || {};
      const userId = req.headers['x-user-id'] || req.body?.userId || 'default-merchant';
      const parsedAmount = Number(amount);

      if (!amount || Number.isNaN(parsedAmount) || parsedAmount < 1) {
        return res.status(400).json({
          success: false,
          error: 'Amount must be at least 1 KES.',
        });
      }

      if (!description || String(description).trim().length === 0) {
        return res.status(400).json({
          success: false,
          error: 'Description is required.',
        });
      }

      const hasCustomSlug = slug !== undefined && slug !== null && String(slug).trim() !== '';
      let finalSlug = hasCustomSlug ? normalizeSlug(slug) : generateRandomSlug();

      if (!finalSlug) {
        return res.status(400).json({
          success: false,
          error: 'Invalid custom slug. Use letters, numbers, and dashes only.',
        });
      }

      if (hasCustomSlug) {
        const existing = await prisma.paymentLink.findUnique({
          where: { slug: finalSlug },
        });
        if (existing) {
          return res.status(400).json({
            success: false,
            error: `The slug "${finalSlug}" is already taken. Try a different one.`,
          });
        }
      } else {
        // Retry random slug generation on unlikely collision
        for (let attempt = 0; attempt < 5; attempt++) {
          const existing = await prisma.paymentLink.findUnique({
            where: { slug: finalSlug },
          });
          if (!existing) break;
          finalSlug = generateRandomSlug();
        }
      }

      const link = await prisma.paymentLink.create({
        data: {
          slug: finalSlug,
          amount: parseFloat(parsedAmount),
          description: String(description).trim(),
          merchantName: merchantName ? String(merchantName).trim() : null,
          userId: String(userId),
        },
      });

      res.json({
        success: true,
        data: {
          id: link.id,
          slug: link.slug,
          amount: link.amount,
          description: link.description,
          merchantName: link.merchantName || process.env.MERCHANT_NAME || 'PayLink Merchant',
          active: link.active,
          url: `/pay/${link.slug}`,
          createdAt: link.createdAt,
        },
      });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  });

  // List all payment links with stats
  app.get('/api/links', async (req, res) => {
    try {
      const links = await prisma.paymentLink.findMany({
        include: {
          _count: {
            select: { payments: true },
          },
          payments: {
            where: { status: 'completed' },
            select: { amount: true },
          },
        },
        orderBy: { createdAt: 'desc' },
      });

      const data = links.map((link) => ({
        id: link.id,
        slug: link.slug,
        amount: link.amount,
        description: link.description,
        active: link.active,
        totalPayments: link._count.payments,
        completedPayments: link.payments.length,
        totalCollected: link.payments.reduce((sum, p) => sum + p.amount, 0),
        url: `/pay/${link.slug}`,
        createdAt: link.createdAt,
      }));

      res.json({ success: true, data });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  });

  // Get a payment link by slug
  app.get('/api/links/:slug', async (req, res) => {
    try {
      const link = await prisma.paymentLink.findUnique({
        where: { slug: req.params.slug },
        include: {
          payments: {
            where: { status: 'completed' },
            select: { amount: true, createdAt: true },
          },
        },
      });

      if (!link) {
        return res.status(404).json({
          success: false,
          error: 'Payment link not found.',
        });
      }

      if (!link.active) {
        return res.status(410).json({
          success: false,
          error: 'This payment link is no longer active.',
        });
      }

      res.json({
        success: true,
        data: {
          id: link.id,
          slug: link.slug,
          amount: link.amount,
          description: link.description,
          merchantName: link.merchantName || process.env.MERCHANT_NAME || 'PayLink Merchant',
          active: link.active,
          totalPayments: link.payments.length,
        },
      });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  });

  // Toggle payment link active state (deactivation / reactivation)
  app.patch('/api/links/:slug/toggle', async (req, res) => {
    try {
      const link = await prisma.paymentLink.findUnique({
        where: { slug: req.params.slug },
      });

      if (!link) {
        return res.status(404).json({
          success: false,
          error: 'Payment link not found.',
        });
      }

      const nextActive =
        typeof req.body?.active === 'boolean' ? req.body.active : !link.active;

      const updated = await prisma.paymentLink.update({
        where: { slug: req.params.slug },
        data: { active: nextActive },
      });

      res.json({
        success: true,
        data: {
          id: updated.id,
          slug: updated.slug,
          active: updated.active,
        },
      });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  });

  // Generate QR code for a payment link
  app.get('/api/links/:slug/qr', async (req, res) => {
    try {
      const link = await prisma.paymentLink.findUnique({
        where: { slug: req.params.slug },
      });

      if (!link) {
        return res.status(404).json({
          success: false,
          error: 'Payment link not found.',
        });
      }

      const baseUrl = process.env.APP_URL || 'http://localhost:5173';
      const url = `${baseUrl.replace(/\/$/, '')}/pay/${link.slug}`;
      const qrDataUrl = await QRCode.toDataURL(url, { width: 300, margin: 2 });

      res.json({ success: true, data: { qr: qrDataUrl, url } });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  });

  // Export payments for a specific link as CSV
  app.get('/api/links/:slug/export', async (req, res) => {
    try {
      const link = await prisma.paymentLink.findUnique({
        where: { slug: req.params.slug },
        include: {
          payments: {
            orderBy: { createdAt: 'desc' },
          },
        },
      });

      if (!link) {
        return res.status(404).json({
          success: false,
          error: 'Payment link not found.',
        });
      }

      const headers = [
        'Payment ID',
        'Created At',
        'Phone Number',
        'Amount (KES)',
        'Status',
        'M-Pesa Receipt',
        'Result Description',
      ];

      const rows = link.payments.map((p) => [
        p.id,
        p.createdAt.toISOString(),
        p.phoneNumber,
        p.amount,
        p.status,
        p.mpesaReceiptNumber || '',
        p.resultDesc || '',
      ]);

      const csv = [headers, ...rows]
        .map((row) => row.map(escapeCsvField).join(','))
        .join('\r\n');

      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader(
        'Content-Disposition',
        `attachment; filename="payments-${link.slug}.csv"`
      );
      res.send(csv);
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  });

  // Initiate STK Push (optionally linked to a PaymentLink)
  app.post('/api/mpesa/stkpush', async (req, res) => {
    try {
      const {
        phoneNumber,
        amount,
        accountReference,
        transactionDesc,
        linkSlug,
        email,
        payerEmail,
        payerName,
      } = req.body || {};

      if (!phoneNumber) {
        return res
          .status(400)
          .json({ success: false, error: 'Phone number is required.' });
      }
      const parsedAmount = Number(amount);
      if (!amount || Number.isNaN(parsedAmount) || parsedAmount < 1) {
        return res
          .status(400)
          .json({ success: false, error: 'Amount must be at least 1 KES.' });
      }

      const formattedPhone = formatPhoneNumber(phoneNumber);
      if (!formattedPhone) {
        return res.status(400).json({
          success: false,
          error: 'Invalid phone number. Use 07XXXXXXXX, 01XXXXXXXX, or 254XXXXXXXXX.',
        });
      }

      const rawEmail = email || payerEmail;
      const resolvedEmail =
        rawEmail && String(rawEmail).trim() ? String(rawEmail).trim() : null;
      if (resolvedEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(resolvedEmail)) {
        return res.status(400).json({
          success: false,
          error: 'Please enter a valid email address for the receipt.',
        });
      }

      let paymentLinkId = null;
      let resolvedRef = accountReference || 'PayLink';
      let resolvedDesc = transactionDesc || 'Payment';

      if (linkSlug) {
        const link = await prisma.paymentLink.findUnique({
          where: { slug: linkSlug },
        });
        if (!link) {
          return res.status(404).json({
            success: false,
            error: 'Payment link not found.',
          });
        }
        if (!link.active) {
          return res.status(410).json({
            success: false,
            error: 'This payment link is no longer active.',
          });
        }
        paymentLinkId = link.id;
        if (!accountReference) {
          resolvedRef = link.slug.slice(0, 12) || 'PayLink';
        }
        if (!transactionDesc) {
          resolvedDesc = link.description.slice(0, 60);
        }
      }

      const result = await sendSTKPush(
        formattedPhone,
        parsedAmount,
        resolvedRef,
        resolvedDesc
      );

      const payment = await prisma.payment.create({
        data: {
          checkoutRequestId: result.CheckoutRequestID,
          merchantRequestId: result.MerchantRequestID,
          phoneNumber: formattedPhone,
          payerEmail: resolvedEmail,
          payerName: payerName ? String(payerName).trim() : null,
          amount: parsedAmount,
          accountReference: resolvedRef,
          transactionDesc: resolvedDesc,
          status: 'pending',
          paymentLinkId,
        },
      });

      res.json({
        success: true,
        message: 'STK Push sent. Check your phone for the M-Pesa prompt.',
        data: {
          paymentId: payment.id,
          checkoutRequestId: result.CheckoutRequestID,
        },
      });
    } catch (error) {
      console.error('STK Push error:', error.message);
      res.status(500).json({ success: false, error: error.message });
    }
  });

  // M-Pesa callback endpoint
  app.post('/api/mpesa/callback', async (req, res) => {
    // Always respond 200 immediately so Safaricom does not retry
    res.status(200).json({ ResultCode: 0, ResultDesc: 'Accepted' });

    try {
      const stkCallback = req.body?.Body?.stkCallback;
      if (!stkCallback || !stkCallback.CheckoutRequestID) {
        console.warn('Received invalid M-Pesa callback payload');
        return;
      }

      const {
        CheckoutRequestID,
        ResultCode,
        ResultDesc,
        CallbackMetadata,
      } = stkCallback;

      console.log(`Callback received for ${CheckoutRequestID}: ResultCode=${ResultCode}`);

      const existing = await prisma.payment.findUnique({
        where: { checkoutRequestId: CheckoutRequestID },
        include: { paymentLink: true },
      });

      if (!existing) {
        console.warn(`No payment record found for CheckoutRequestID: ${CheckoutRequestID}`);
        return;
      }

      // Idempotency guard: ignore duplicate callbacks once finalized
      if (existing.status !== 'pending') {
        console.log(
          `Duplicate callback ignored for ${CheckoutRequestID} (already ${existing.status})`
        );
        return;
      }

      const merchantUserId = existing.paymentLink?.userId || 'default-merchant';
      const merchantName =
        existing.paymentLink?.merchantName ||
        process.env.MERCHANT_NAME ||
        'PayLink Merchant';
      const description =
        existing.paymentLink?.description || existing.transactionDesc || 'Payment';

      if (ResultCode === 0) {
        const receipt = getCallbackValue(CallbackMetadata, 'MpesaReceiptNumber');
        const transactionDate = getCallbackValue(CallbackMetadata, 'TransactionDate');
        const callbackAmount = getCallbackValue(CallbackMetadata, 'Amount');
        const callbackPhone = getCallbackValue(CallbackMetadata, 'PhoneNumber');

        const paidAmount =
          callbackAmount !== null && callbackAmount !== undefined
            ? Number(callbackAmount)
            : existing.amount;
        const paidPhone = callbackPhone ? String(callbackPhone) : existing.phoneNumber;
        const receiptStr = receipt ? String(receipt) : null;
        const paidAt = new Date();

        await prisma.payment.update({
          where: { checkoutRequestId: CheckoutRequestID },
          data: {
            status: 'completed',
            resultCode: ResultCode,
            resultDesc: ResultDesc,
            mpesaReceiptNumber: receiptStr,
            transactionDate: transactionDate != null ? String(transactionDate) : null,
            paidAt,
          },
        });

        console.log(`Payment ${CheckoutRequestID} completed. Receipt: ${receipt}`);

        // 1. REAL-TIME: Notify the payer via WebSocket
        emitPayerStatus(existing, {
          status: 'completed',
          paymentId: existing.id,
          mpesaReceiptNumber: receiptStr,
          amount: paidAmount,
          phoneNumber: paidPhone,
          paidAt: paidAt.toISOString(),
        });

        // 2. EMAIL: Send formatted receipt to payer (fire-and-forget)
        if (existing.payerEmail) {
          const { html, text } = buildPaymentReceiptEmail({
            payerName: existing.payerName || 'Customer',
            amount: paidAmount,
            merchantName,
            description,
            transactionId: existing.id,
            mpesaReceiptNumber: receiptStr || 'Confirmed',
            paidAt,
          });

          sendTransactionalEmail({
            to: existing.payerEmail,
            subject: `Payment Receipt - KES ${Number(paidAmount).toLocaleString()}`,
            html,
            text,
          }).catch((err) =>
            console.error('Receipt email failed:', err.message)
          );
        }

        // Legacy optional merchant confirmation email notification (v1 compatibility)
        notifyPayment(null, {
          amount: paidAmount,
          receipt: receiptStr || 'N/A',
          phone: paidPhone,
          description,
        }).catch((emailErr) =>
          console.error('Failed to send payment notification email:', emailErr.message)
        );

        // 3. SMS: Notify merchant via Africa's Talking (fire-and-forget)
        const merchantPhone = process.env.MERCHANT_PHONE;
        if (merchantPhone) {
          const smsMessage = buildSMS('paymentReceived', {
            amount: paidAmount,
            phone: paidPhone,
            mpesaReceipt: receiptStr,
          });

          sendSmsMessage({
            to: merchantPhone,
            message: smsMessage,
          }).catch((err) =>
            console.error('Merchant SMS failed:', err.message)
          );
        }

        // 4. NOTIFICATION: Real-time notification bell & toast for merchant
        try {
          await notificationService.createNotification({
            type: 'payment_received',
            title: 'Payment Received',
            message: `KES ${Number(paidAmount).toLocaleString()} received from ${formatDisplayPhone(paidPhone)}`,
            data: {
              paymentId: existing.id,
              amount: paidAmount,
              phone: paidPhone,
              mpesaReceiptNumber: receiptStr,
              linkSlug: existing.paymentLink?.slug || null,
            },
            userId: merchantUserId,
          });
        } catch (notifErr) {
          console.error('Failed to create merchant notification:', notifErr.message);
        }
      } else {
        const status = ResultCode === 1032 ? 'cancelled' : 'failed';
        const failureReason = ResultDesc || 'Transaction could not be completed.';

        await prisma.payment.update({
          where: { checkoutRequestId: CheckoutRequestID },
          data: {
            status,
            resultCode: ResultCode,
            resultDesc: ResultDesc,
            failureReason,
          },
        });

        console.log(`Payment ${CheckoutRequestID} ${status}: ${ResultDesc}`);

        // Notify payer via WebSocket
        emitPayerStatus(existing, {
          status,
          paymentId: existing.id,
          reason: failureReason,
          resultDesc: failureReason,
        });

        // Notify merchant dashboard bell
        try {
          await notificationService.createNotification({
            type: 'payment_failed',
            title: status === 'cancelled' ? 'Payment Cancelled' : 'Payment Failed',
            message: `Payment of KES ${Number(existing.amount).toLocaleString()} ${status}: ${failureReason}`,
            data: {
              paymentId: existing.id,
              amount: existing.amount,
              reason: failureReason,
              linkSlug: existing.paymentLink?.slug || null,
            },
            userId: merchantUserId,
          });
        } catch (notifErr) {
          console.error('Failed to create failure notification:', notifErr.message);
        }
      }
    } catch (error) {
      console.error('Error processing callback:', error.message);
      // Do not throw -- 200 response was already sent
    }
  });

  // Shared handler for polling/reading a single payment
  async function handleGetPayment(req, res) {
    try {
      const payment = await prisma.payment.findUnique({
        where: { id: req.params.id },
        include: {
          paymentLink: {
            select: { slug: true, description: true },
          },
        },
      });

      if (!payment) {
        return res.status(404).json({ success: false, error: 'Payment not found' });
      }

      res.json({ success: true, data: payment });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  }

  app.get('/api/payments/:id/poll', handleGetPayment);
  app.get('/api/payments/:id', handleGetPayment);

  // List all payments (optionally filtered by linkSlug)
  app.get('/api/payments', async (req, res) => {
    try {
      const { linkSlug } = req.query || {};
      const where = linkSlug ? { paymentLink: { slug: String(linkSlug) } } : undefined;

      const payments = await prisma.payment.findMany({
        where,
        include: {
          paymentLink: {
            select: { slug: true, description: true },
          },
        },
        orderBy: { createdAt: 'desc' },
      });

      res.json({ success: true, data: payments });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  });

  // Serve built React frontend in production if client/dist exists
  const clientDistPath = path.join(__dirname, 'client', 'dist');
  if (fs.existsSync(clientDistPath)) {
    app.use(express.static(clientDistPath));
    app.get(/^\/(?!api\/).*/, (req, res) => {
      res.sendFile(path.join(clientDistPath, 'index.html'));
    });
  }

  return {
    app,
    prisma,
    server,
    io,
    payerSockets,
    merchantSockets,
    notificationService,
  };
}

if (require.main === module) {
  const { server, io, prisma } = createApp();
  const PORT = process.env.PORT || 3000;
  server.listen(PORT, () => {
    console.log(`PayLink v2 server running on http://localhost:${PORT}`);
  });

  const shutdown = async () => {
    io.close();
    server.close();
    await prisma.$disconnect();
    process.exit(0);
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

module.exports = {
  createApp,
  getCallbackValue,
  formatPhoneNumber,
  generateRandomSlug,
  normalizeSlug,
};
