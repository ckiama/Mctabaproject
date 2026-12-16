import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { socket } from '../socket';
import { playNotificationSound } from '../utils/sound';

const NotificationContext = createContext();
const API_URL = 'http://localhost:3001/api';

export function NotificationProvider({ children, userId }) {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [toast, setToast] = useState(null);
  const [activeCategory, setActiveCategory] = useState('all');
  const [preferences, setPreferences] = useState({
    sound: true,
    payment: true,
    message: true,
    system: true,
  });

  // Fetch preferences
  useEffect(() => {
    if (!userId) return;
    fetch(`${API_URL}/preferences`, { headers: { 'x-user-id': userId } })
      .then((res) => res.json())
      .then((data) => {
        if (data && typeof data === 'object') setPreferences(data);
      })
      .catch((err) => console.error('Failed to load preferences:', err));
  }, [userId]);

  // Fetch notifications based on category
  const fetchNotifications = useCallback(async (category = activeCategory) => {
    if (!userId) return;
    try {
      const response = await fetch(`${API_URL}/notifications?category=${category}`, {
        headers: { 'x-user-id': userId },
      });
      const data = await response.json();
      setNotifications(data.notifications || []);
      setUnreadCount(data.unreadCount || 0);
    } catch (error) {
      console.error('Failed to fetch notifications:', error);
    }
  }, [userId, activeCategory]);

  useEffect(() => {
    fetchNotifications(activeCategory);
  }, [fetchNotifications, activeCategory]);

  // Listen for real-time notifications via Socket.IO
  useEffect(() => {
    if (!userId) return;

    socket.connect();
    socket.emit('register-user', userId);

    const handleNewNotification = (notification) => {
      // Update state with newly arrived notification
      setNotifications((prev) => [notification, ...prev]);
      setUnreadCount((prev) => prev + 1);

      // Play sound if enabled in preferences
      if (preferences.sound !== false) {
        playNotificationSound();
      }

      // Show toast
      setToast(notification);
      setTimeout(() => {
        setToast((curr) => (curr && curr.id === notification.id ? null : curr));
      }, 5000);
    };

    socket.on('new-notification', handleNewNotification);

    return () => {
      socket.off('new-notification', handleNewNotification);
      socket.disconnect();
    };
  }, [userId, preferences.sound]);

  const markAsRead = useCallback(async (notificationId) => {
    try {
      await fetch(`${API_URL}/notifications/${notificationId}/read`, {
        method: 'PATCH',
        headers: { 'x-user-id': userId },
      });
      setNotifications((prev) =>
        prev.map((n) => (n.id === notificationId ? { ...n, read: true } : n))
      );
      setUnreadCount((prev) => Math.max(0, prev - 1));
    } catch (error) {
      console.error('Failed to mark as read:', error);
    }
  }, [userId]);

  const markAllAsRead = useCallback(async () => {
    try {
      await fetch(`${API_URL}/notifications/read-all`, {
        method: 'PATCH',
        headers: { 'x-user-id': userId },
      });
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
      setUnreadCount(0);
    } catch (error) {
      console.error('Failed to mark all as read:', error);
    }
  }, [userId]);

  const deleteNotification = useCallback(async (notificationId) => {
    try {
      await fetch(`${API_URL}/notifications/${notificationId}`, {
        method: 'DELETE',
        headers: { 'x-user-id': userId },
      });
      setNotifications((prev) => {
        const item = prev.find((n) => n.id === notificationId);
        if (item && !item.read) {
          setUnreadCount((count) => Math.max(0, count - 1));
        }
        return prev.filter((n) => n.id !== notificationId);
      });
    } catch (error) {
      console.error('Failed to delete notification:', error);
    }
  }, [userId]);

  const updatePreferences = useCallback(async (newPrefs) => {
    try {
      setPreferences(newPrefs);
      await fetch(`${API_URL}/preferences`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': userId,
        },
        body: JSON.stringify(newPrefs),
      });
    } catch (error) {
      console.error('Failed to update preferences:', error);
    }
  }, [userId]);

  const dismissToast = useCallback(() => {
    setToast(null);
  }, []);

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        unreadCount,
        toast,
        activeCategory,
        setActiveCategory,
        preferences,
        updatePreferences,
        markAsRead,
        markAllAsRead,
        deleteNotification,
        dismissToast,
        refreshNotifications: () => fetchNotifications(activeCategory),
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotifications must be used within a NotificationProvider');
  }
  return context;
}
