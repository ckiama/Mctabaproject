import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { socket } from '../socket';

const NotificationContext = createContext(null);

export function NotificationProvider({ userId = 'default-merchant', children }) {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [toasts, setToasts] = useState([]);
  const [lastPaymentEvent, setLastPaymentEvent] = useState(0);

  const fetchNotifications = useCallback(async () => {
    try {
      const res = await fetch('/api/notifications', {
        headers: { 'x-user-id': userId },
      });
      const result = await res.json();
      if (result.success && result.data) {
        setNotifications(result.data.notifications || []);
        setUnreadCount(result.data.unreadCount || 0);
      }
    } catch (err) {
      console.error('Failed to fetch notifications:', err);
    }
  }, [userId]);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  const dismissToast = useCallback((toastId) => {
    setToasts((prev) => prev.filter((t) => t.toastId !== toastId));
  }, []);

  useEffect(() => {
    function handleConnect() {
      socket.emit('register-merchant', userId);
    }

    function handleNotification(notification) {
      if (!notification) return;

      setNotifications((prev) => {
        if (prev.some((n) => n.id === notification.id)) {
          return prev;
        }
        return [notification, ...prev];
      });
      setUnreadCount((prev) => prev + (notification.read ? 0 : 1));
      setLastPaymentEvent((prev) => prev + 1);

      const toastId = `${notification.id}-${Date.now()}`;
      setToasts((prev) => [...prev, { ...notification, toastId }]);
      setTimeout(() => {
        dismissToast(toastId);
      }, 5000);
    }

    socket.on('connect', handleConnect);
    socket.on('notification', handleNotification);

    if (!socket.connected) {
      socket.connect();
    } else {
      handleConnect();
    }

    return () => {
      socket.off('connect', handleConnect);
      socket.off('notification', handleNotification);
      socket.disconnect();
    };
  }, [userId, dismissToast]);

  const markAsRead = useCallback(
    async (id) => {
      try {
        const res = await fetch(`/api/notifications/${id}/read`, {
          method: 'PATCH',
          headers: { 'x-user-id': userId },
        });
        const result = await res.json();
        if (result.success) {
          setNotifications((prev) =>
            prev.map((n) => (n.id === id ? { ...n, read: true } : n))
          );
          if (typeof result.unreadCount === 'number') {
            setUnreadCount(result.unreadCount);
          } else {
            setUnreadCount((prev) => Math.max(0, prev - 1));
          }
        }
      } catch (err) {
        console.error('Failed to mark notification as read:', err);
      }
    },
    [userId]
  );

  const markAllAsRead = useCallback(async () => {
    try {
      const res = await fetch('/api/notifications/read-all', {
        method: 'PATCH',
        headers: { 'x-user-id': userId },
      });
      const result = await res.json();
      if (result.success) {
        setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
        setUnreadCount(0);
      }
    } catch (err) {
      console.error('Failed to mark all notifications as read:', err);
    }
  }, [userId]);

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        unreadCount,
        toasts,
        lastPaymentEvent,
        markAsRead,
        markAllAsRead,
        dismissToast,
        refreshNotifications: fetchNotifications,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  const ctx = useContext(NotificationContext);
  if (!ctx) {
    throw new Error('useNotifications must be used within a NotificationProvider');
  }
  return ctx;
}
