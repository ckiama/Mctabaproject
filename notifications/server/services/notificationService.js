const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

// Store the Socket.IO instance so we can push notifications
let io = null;

// Map of userId -> socketId for connected users
const connectedUsers = new Map();

function initialize(socketIoInstance) {
  io = socketIoInstance;

  io.on('connection', (socket) => {
    // When a user authenticates, register their socket
    socket.on('register-user', (userId) => {
      connectedUsers.set(userId, socket.id);
      socket.userId = userId;
      console.log(`User ${userId} registered for notifications (socket: ${socket.id})`);
    });

    socket.on('disconnect', () => {
      if (socket.userId) {
        connectedUsers.delete(socket.userId);
        console.log(`User ${socket.userId} unregistered from notifications`);
      }
    });
  });
}

async function createNotification({ type, title, message, data, userId }) {
  // Check user preferences if set
  const user = await prisma.user.findUnique({
    where: { id: userId },
  });

  let shouldPush = true;
  if (user && user.preferences) {
    try {
      const prefs = typeof user.preferences === 'string' ? JSON.parse(user.preferences) : user.preferences;
      if (type.startsWith('payment') && prefs.payment === false) shouldPush = false;
      if (type === 'new_message' && prefs.message === false) shouldPush = false;
      if (type === 'system' && prefs.system === false) shouldPush = false;
    } catch (e) {
      console.error('Error parsing user preferences:', e);
    }
  }

  // 1. Save to database
  const notification = await prisma.notification.create({
    data: {
      type,
      title,
      message,
      data: data ? (typeof data === 'string' ? data : JSON.stringify(data)) : null,
      userId,
    },
  });

  // Parse data back to object for client consumption
  const formattedNotification = {
    ...notification,
    data: notification.data ? JSON.parse(notification.data) : {},
  };

  // 2. Push to user if they are connected
  const socketId = connectedUsers.get(userId);
  if (socketId && io && shouldPush) {
    io.to(socketId).emit('new-notification', formattedNotification);
    console.log(`Notification pushed to user ${userId}`);
  } else if (!shouldPush) {
    console.log(`Notification saved to DB, but skipped real-time push per user preferences.`);
  } else {
    console.log(`User ${userId} is offline. Notification saved for later.`);
  }

  return formattedNotification;
}

async function getNotifications(userId, { limit = 50, offset = 0, category = 'all' } = {}) {
  const where = { userId };
  if (category === 'payments') {
    where.type = { in: ['payment_received', 'payment_failed'] };
  } else if (category === 'messages') {
    where.type = 'new_message';
  } else if (category === 'system') {
    where.type = 'system';
  }

  const rawNotifications = await prisma.notification.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    take: limit,
    skip: offset,
  });

  return rawNotifications.map(n => ({
    ...n,
    data: n.data ? JSON.parse(n.data) : {},
  }));
}

async function getUnreadCount(userId) {
  const count = await prisma.notification.count({
    where: { userId, read: false },
  });
  return count;
}

async function markAsRead(notificationId, userId) {
  const notification = await prisma.notification.updateMany({
    where: { id: notificationId, userId },
    data: { read: true },
  });
  return notification;
}

async function markAllAsRead(userId) {
  const result = await prisma.notification.updateMany({
    where: { userId, read: false },
    data: { read: true },
  });
  return result;
}

async function deleteNotification(notificationId, userId) {
  const result = await prisma.notification.deleteMany({
    where: { id: notificationId, userId },
  });
  return result;
}

async function getUserPreferences(userId) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { preferences: true },
  });
  if (!user || !user.preferences) {
    return { sound: true, payment: true, message: true, system: true };
  }
  return typeof user.preferences === 'string' ? JSON.parse(user.preferences) : user.preferences;
}

async function updateUserPreferences(userId, preferences) {
  return await prisma.user.update({
    where: { id: userId },
    data: {
      preferences: typeof preferences === 'string' ? preferences : JSON.stringify(preferences),
    },
  });
}

module.exports = {
  prisma,
  initialize,
  createNotification,
  getNotifications,
  getUnreadCount,
  markAsRead,
  markAllAsRead,
  deleteNotification,
  getUserPreferences,
  updateUserPreferences,
};
