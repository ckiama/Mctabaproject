function serializeNotification(record) {
  let parsedData = null;
  if (record.data) {
    try {
      parsedData = JSON.parse(record.data);
    } catch {
      parsedData = null;
    }
  }
  return {
    id: record.id,
    type: record.type,
    title: record.title,
    message: record.message,
    data: parsedData,
    read: record.read,
    userId: record.userId,
    createdAt: record.createdAt,
  };
}

/**
 * Create a notification service bound to a Prisma client and optional Socket.IO server.
 */
function createNotificationService({ prisma, getIO, merchantSockets } = {}) {
  async function createNotification({
    type,
    title,
    message,
    data = null,
    userId = 'default-merchant',
  }) {
    const record = await prisma.notification.create({
      data: {
        type,
        title,
        message,
        data: data ? JSON.stringify(data) : null,
        userId,
      },
    });

    const formatted = serializeNotification(record);

    const io = typeof getIO === 'function' ? getIO() : null;
    if (io) {
      io.to(`merchant:${userId}`).emit('notification', formatted);
      if (merchantSockets) {
        const socketId = merchantSockets.get(userId);
        if (socketId) {
          // Ensure direct socket emission if not already joined via room
          const targetSocket = io.sockets?.sockets?.get(socketId);
          if (targetSocket && !targetSocket.rooms?.has(`merchant:${userId}`)) {
            io.to(socketId).emit('notification', formatted);
          }
        }
      }
    }

    return formatted;
  }

  async function listNotifications(userId = 'default-merchant', limit = 30) {
    const [items, unreadCount] = await Promise.all([
      prisma.notification.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        take: limit,
      }),
      prisma.notification.count({
        where: { userId, read: false },
      }),
    ]);

    return {
      notifications: items.map(serializeNotification),
      unreadCount,
    };
  }

  async function markAsRead(id, userId = 'default-merchant') {
    const existing = await prisma.notification.findFirst({
      where: { id, userId },
    });

    if (!existing) {
      return null;
    }

    const updated = await prisma.notification.update({
      where: { id },
      data: { read: true },
    });

    const unreadCount = await prisma.notification.count({
      where: { userId, read: false },
    });

    return {
      notification: serializeNotification(updated),
      unreadCount,
    };
  }

  async function markAllAsRead(userId = 'default-merchant') {
    await prisma.notification.updateMany({
      where: { userId, read: false },
      data: { read: true },
    });

    return { unreadCount: 0 };
  }

  return {
    createNotification,
    listNotifications,
    markAsRead,
    markAllAsRead,
  };
}

module.exports = {
  createNotificationService,
  serializeNotification,
};
