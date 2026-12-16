import { useState } from 'react';
import { useNotifications } from '../context/NotificationContext';

export default function NotificationBell() {
  const [isOpen, setIsOpen] = useState(false);
  const [showPreferences, setShowPreferences] = useState(false);

  const {
    notifications,
    unreadCount,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    activeCategory,
    setActiveCategory,
    preferences,
    updatePreferences,
  } = useNotifications();

  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    return date.toLocaleDateString('en-KE');
  };

  const getIcon = (type) => {
    switch (type) {
      case 'payment_received':
        return '💰';
      case 'payment_failed':
        return '⚠️';
      case 'new_message':
        return '💬';
      case 'system':
        return '🔔';
      default:
        return '📌';
    }
  };

  const categories = [
    { id: 'all', label: 'All' },
    { id: 'payments', label: 'Payments' },
    { id: 'messages', label: 'Messages' },
    { id: 'system', label: 'System' },
  ];

  return (
    <div style={styles.container}>
      {/* Bell Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        style={styles.bellButton}
        aria-label={`Notifications: ${unreadCount} unread`}
        title="View Notifications"
      >
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
          <path d="M13.73 21a2 2 0 0 1-3.46 0" />
        </svg>

        {/* Badge */}
        {unreadCount > 0 && (
          <span style={styles.badge}>
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {/* Dropdown */}
      {isOpen && (
        <div style={styles.dropdown}>
          {/* Header */}
          <div style={styles.dropdownHeader}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <h3 style={styles.dropdownTitle}>Notifications</h3>
              <button
                onClick={() => setShowPreferences(!showPreferences)}
                style={styles.settingsButton}
                title="Notification Settings"
              >
                ⚙️
              </button>
            </div>
            {unreadCount > 0 && (
              <button onClick={markAllAsRead} style={styles.markAllButton}>
                Mark all as read
              </button>
            )}
          </div>

          {/* Preferences Subpanel (Exercise Feature) */}
          {showPreferences && (
            <div style={styles.preferencesPanel}>
              <div style={styles.prefTitle}>Alert Preferences:</div>
              <label style={styles.prefItem}>
                <input
                  type="checkbox"
                  checked={preferences.sound !== false}
                  onChange={(e) =>
                    updatePreferences({ ...preferences, sound: e.target.checked })
                  }
                />
                Play notification chime
              </label>
              <label style={styles.prefItem}>
                <input
                  type="checkbox"
                  checked={preferences.payment !== false}
                  onChange={(e) =>
                    updatePreferences({ ...preferences, payment: e.target.checked })
                  }
                />
                Push payment notifications
              </label>
              <label style={styles.prefItem}>
                <input
                  type="checkbox"
                  checked={preferences.message !== false}
                  onChange={(e) =>
                    updatePreferences({ ...preferences, message: e.target.checked })
                  }
                />
                Push message notifications
              </label>
              <label style={styles.prefItem}>
                <input
                  type="checkbox"
                  checked={preferences.system !== false}
                  onChange={(e) =>
                    updatePreferences({ ...preferences, system: e.target.checked })
                  }
                />
                Push system notifications
              </label>
            </div>
          )}

          {/* Category Tabs (Exercise Feature) */}
          <div style={styles.tabsContainer}>
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                style={{
                  ...styles.tabButton,
                  ...(activeCategory === cat.id ? styles.activeTab : {}),
                }}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {/* Notification List */}
          <div style={styles.notificationList}>
            {notifications.length === 0 ? (
              <div style={styles.emptyState}>No notifications yet</div>
            ) : (
              notifications.map((notification) => (
                <div
                  key={notification.id}
                  style={{
                    ...styles.notificationItem,
                    backgroundColor: notification.read ? '#fff' : '#f0f7ff',
                  }}
                  onClick={() => {
                    if (!notification.read) {
                      markAsRead(notification.id);
                    }
                  }}
                >
                  <div style={styles.notificationIcon}>
                    {getIcon(notification.type)}
                  </div>
                  <div style={styles.notificationContent}>
                    <p style={styles.notificationTitle}>{notification.title}</p>
                    <p style={styles.notificationMessage}>{notification.message}</p>
                    <span style={styles.notificationTime}>
                      {formatTime(notification.createdAt)}
                    </span>
                  </div>

                  <div style={styles.itemActions}>
                    {!notification.read && <span style={styles.unreadDot}></span>}
                    {/* Delete button (Exercise Feature) */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteNotification(notification.id);
                      }}
                      style={styles.deleteButton}
                      title="Delete notification"
                    >
                      ×
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}

const styles = {
  container: {
    position: 'relative',
  },
  bellButton: {
    position: 'relative',
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    padding: '8px',
    color: '#333',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    position: 'absolute',
    top: '2px',
    right: '2px',
    backgroundColor: '#ef4444',
    color: '#fff',
    fontSize: '11px',
    fontWeight: 'bold',
    borderRadius: '10px',
    minWidth: '18px',
    height: '18px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '0 4px',
  },
  dropdown: {
    position: 'absolute',
    top: '100%',
    right: 0,
    width: '380px',
    maxHeight: '520px',
    backgroundColor: '#fff',
    borderRadius: '12px',
    boxShadow: '0 8px 30px rgba(0,0,0,0.18)',
    border: '1px solid #e0e0e0',
    zIndex: 1000,
    overflow: 'hidden',
    display: 'flex',
    flexDirection: 'column',
  },
  dropdownHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '14px 18px',
    borderBottom: '1px solid #f0f0f0',
  },
  dropdownTitle: {
    fontSize: '16px',
    fontWeight: '600',
    margin: 0,
  },
  settingsButton: {
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    fontSize: '14px',
    padding: '2px',
  },
  markAllButton: {
    background: 'none',
    border: 'none',
    color: '#0066ff',
    cursor: 'pointer',
    fontSize: '13px',
    fontWeight: '500',
  },
  preferencesPanel: {
    padding: '10px 18px',
    backgroundColor: '#f8fafc',
    borderBottom: '1px solid #e2e8f0',
    fontSize: '12px',
  },
  prefTitle: {
    fontWeight: '600',
    marginBottom: '6px',
    color: '#475569',
  },
  prefItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    marginBottom: '4px',
    cursor: 'pointer',
    color: '#334155',
  },
  tabsContainer: {
    display: 'flex',
    borderBottom: '1px solid #f0f0f0',
    backgroundColor: '#fafafa',
  },
  tabButton: {
    flex: 1,
    background: 'none',
    border: 'none',
    padding: '8px 4px',
    fontSize: '12px',
    fontWeight: '500',
    color: '#666',
    cursor: 'pointer',
    borderBottom: '2px solid transparent',
  },
  activeTab: {
    color: '#0066ff',
    borderBottom: '2px solid #0066ff',
    fontWeight: '600',
  },
  notificationList: {
    overflowY: 'auto',
    maxHeight: '380px',
  },
  emptyState: {
    padding: '40px 20px',
    textAlign: 'center',
    color: '#999',
    fontSize: '14px',
  },
  notificationItem: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: '12px',
    padding: '12px 16px',
    borderBottom: '1px solid #f5f5f5',
    cursor: 'pointer',
    transition: 'background-color 0.15s',
  },
  notificationIcon: {
    fontSize: '18px',
    marginTop: '2px',
    flexShrink: 0,
  },
  notificationContent: {
    flex: 1,
    minWidth: 0,
  },
  notificationTitle: {
    fontSize: '14px',
    fontWeight: '600',
    margin: '0 0 2px 0',
    color: '#1a1a1a',
  },
  notificationMessage: {
    fontSize: '13px',
    color: '#555',
    margin: '0 0 4px 0',
    lineHeight: '1.4',
    wordBreak: 'break-word',
  },
  notificationTime: {
    fontSize: '11px',
    color: '#999',
  },
  itemActions: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '8px',
    marginLeft: '6px',
  },
  unreadDot: {
    width: '8px',
    height: '8px',
    borderRadius: '50%',
    backgroundColor: '#0066ff',
    flexShrink: 0,
    marginTop: '4px',
  },
  deleteButton: {
    background: 'none',
    border: 'none',
    color: '#bbb',
    cursor: 'pointer',
    fontSize: '18px',
    lineHeight: '1',
    padding: '2px',
    borderRadius: '4px',
  },
};
