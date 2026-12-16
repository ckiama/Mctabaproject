const express = require('express');

function createNotificationsRouter(notificationService) {
  const router = express.Router();

  router.get('/notifications', async (req, res) => {
    try {
      const userId = req.headers['x-user-id'] || 'default-merchant';
      const result = await notificationService.listNotifications(userId);
      res.json({
        success: true,
        data: result,
        ...result,
      });
    } catch (error) {
      console.error('Failed to list notifications:', error);
      res.status(500).json({ success: false, error: 'Failed to fetch notifications' });
    }
  });

  router.patch('/notifications/read-all', async (req, res) => {
    try {
      const userId = req.headers['x-user-id'] || 'default-merchant';
      const result = await notificationService.markAllAsRead(userId);
      res.json({
        success: true,
        data: result,
        ...result,
      });
    } catch (error) {
      console.error('Failed to mark all notifications as read:', error);
      res.status(500).json({ success: false, error: 'Failed to update notifications' });
    }
  });

  router.patch('/notifications/:id/read', async (req, res) => {
    try {
      const userId = req.headers['x-user-id'] || 'default-merchant';
      const result = await notificationService.markAsRead(req.params.id, userId);
      if (!result) {
        return res.status(404).json({ success: false, error: 'Notification not found' });
      }
      res.json({
        success: true,
        data: result,
        ...result,
      });
    } catch (error) {
      console.error('Failed to mark notification as read:', error);
      res.status(500).json({ success: false, error: 'Failed to update notification' });
    }
  });

  return router;
}

module.exports = {
  createNotificationsRouter,
};
