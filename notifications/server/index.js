const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const notificationService = require('./services/notificationService');

const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST', 'PATCH', 'DELETE'],
  },
});

// Initialize notification service with Socket.IO
notificationService.initialize(io);

// Seed default user on start if not existing
async function ensureSeedUser() {
  try {
    const existing = await notificationService.prisma.user.findUnique({
      where: { id: 'user-123' },
    });
    if (!existing) {
      await notificationService.prisma.user.create({
        data: {
          id: 'user-123',
          name: 'Wanjiku Kamau',
          email: 'wanjiku@paylink.co.ke',
          preferences: JSON.stringify({ sound: true, payment: true, message: true, system: true }),
        },
      });
      console.log('Seeded demo user: user-123 (Wanjiku Kamau)');
    }
  } catch (err) {
    console.error('Seed user error:', err);
  }
}

// --- Notification API Routes ---

// Get notifications for authenticated user
app.get('/api/notifications', async (req, res) => {
  try {
    const userId = req.headers['x-user-id'] || 'user-123';
    const limit = parseInt(req.query.limit) || 50;
    const offset = parseInt(req.query.offset) || 0;
    const category = req.query.category || 'all';

    const notifications = await notificationService.getNotifications(userId, {
      limit,
      offset,
      category,
    });
    const unreadCount = await notificationService.getUnreadCount(userId);
    res.json({ notifications, unreadCount });
  } catch (error) {
    console.error('Error fetching notifications:', error);
    res.status(500).json({ error: 'Failed to fetch notifications' });
  }
});

// Mark a single notification as read
app.patch('/api/notifications/:id/read', async (req, res) => {
  try {
    const userId = req.headers['x-user-id'] || 'user-123';
    await notificationService.markAsRead(req.params.id, userId);
    res.json({ success: true });
  } catch (error) {
    console.error('Error marking notification as read:', error);
    res.status(500).json({ error: 'Failed to mark notification as read' });
  }
});

// Mark all notifications as read
app.patch('/api/notifications/read-all', async (req, res) => {
  try {
    const userId = req.headers['x-user-id'] || 'user-123';
    await notificationService.markAllAsRead(userId);
    res.json({ success: true });
  } catch (error) {
    console.error('Error marking all as read:', error);
    res.status(500).json({ error: 'Failed to mark all as read' });
  }
});

// Delete a notification (Practical Exercise Feature)
app.delete('/api/notifications/:id', async (req, res) => {
  try {
    const userId = req.headers['x-user-id'] || 'user-123';
    await notificationService.deleteNotification(req.params.id, userId);
    res.json({ success: true, message: 'Notification deleted' });
  } catch (error) {
    console.error('Error deleting notification:', error);
    res.status(500).json({ error: 'Failed to delete notification' });
  }
});

// Preferences routes (Practical Exercise Feature)
app.get('/api/preferences', async (req, res) => {
  try {
    const userId = req.headers['x-user-id'] || 'user-123';
    const preferences = await notificationService.getUserPreferences(userId);
    res.json(preferences);
  } catch (error) {
    console.error('Error fetching preferences:', error);
    res.status(500).json({ error: 'Failed to fetch preferences' });
  }
});

app.put('/api/preferences', async (req, res) => {
  try {
    const userId = req.headers['x-user-id'] || 'user-123';
    const preferences = req.body;
    await notificationService.updateUserPreferences(userId, preferences);
    res.json({ success: true, preferences });
  } catch (error) {
    console.error('Error updating preferences:', error);
    res.status(500).json({ error: 'Failed to update preferences' });
  }
});

// --- Test triggers ---
app.post('/api/test/payment', async (req, res) => {
  try {
    const { merchantId = 'user-123', amount = 2500, phone = '0712345678', type = 'payment_received' } = req.body;

    const isSuccess = type === 'payment_received';
    await notificationService.createNotification({
      type: isSuccess ? 'payment_received' : 'payment_failed',
      title: isSuccess ? 'Payment Received' : 'Payment Failed',
      message: isSuccess
        ? `Payment of KES ${Number(amount).toLocaleString()} received from ${phone}`
        : `Payment of KES ${Number(amount).toLocaleString()} from ${phone} failed -- insufficient funds`,
      data: {
        amount,
        phone,
        transactionId: `TXN${Date.now()}`
      },
      userId: merchantId,
    });

    res.json({ success: true, message: 'Payment notification triggered' });
  } catch (error) {
    console.error('Error simulating payment:', error);
    res.status(500).json({ error: 'Failed to process payment' });
  }
});

app.post('/api/test/message', async (req, res) => {
  try {
    const { merchantId = 'user-123', sender = 'Ochieng', content = 'Hello, is the order ready for pickup?' } = req.body;
    await notificationService.createNotification({
      type: 'new_message',
      title: `New message from ${sender}`,
      message: content,
      data: { sender, timestamp: new Date().toISOString() },
      userId: merchantId,
    });
    res.json({ success: true, message: 'Message notification triggered' });
  } catch (error) {
    console.error('Error simulating message:', error);
    res.status(500).json({ error: 'Failed to process message' });
  }
});

app.post('/api/test/system', async (req, res) => {
  try {
    const { merchantId = 'user-123', title = 'System Maintenance', message = 'Scheduled maintenance tonight at 2:00 AM EAT' } = req.body;
    await notificationService.createNotification({
      type: 'system',
      title,
      message,
      data: { priority: 'high' },
      userId: merchantId,
    });
    res.json({ success: true, message: 'System notification triggered' });
  } catch (error) {
    console.error('Error simulating system notice:', error);
    res.status(500).json({ error: 'Failed to process system alert' });
  }
});

const PORT = process.env.PORT || 3001;
server.listen(PORT, async () => {
  await ensureSeedUser();
  console.log(`Server running on http://localhost:${PORT}`);
});
