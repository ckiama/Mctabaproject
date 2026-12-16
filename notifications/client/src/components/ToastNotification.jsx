import { useNotifications } from '../context/NotificationContext';

export default function ToastNotification() {
  const { toast, dismissToast } = useNotifications();

  if (!toast) return null;

  const bgColor =
    toast.type === 'payment_received'
      ? '#22c55e'
      : toast.type === 'payment_failed'
      ? '#ef4444'
      : toast.type === 'new_message'
      ? '#3b82f6'
      : '#6366f1';

  return (
    <div style={{ ...styles.toast, backgroundColor: bgColor }}>
      <div style={styles.toastContent}>
        <p style={styles.toastTitle}>{toast.title}</p>
        <p style={styles.toastMessage}>{toast.message}</p>
      </div>
      <button onClick={dismissToast} style={styles.dismissButton} aria-label="Dismiss">
        ✕
      </button>
    </div>
  );
}

const styles = {
  toast: {
    position: 'fixed',
    top: '20px',
    right: '20px',
    padding: '16px 20px',
    borderRadius: '10px',
    color: '#fff',
    display: 'flex',
    alignItems: 'flex-start',
    gap: '12px',
    boxShadow: '0 4px 16px rgba(0,0,0,0.25)',
    zIndex: 9999,
    maxWidth: '400px',
    animation: 'slideIn 0.3s ease-out',
  },
  toastContent: {
    flex: 1,
  },
  toastTitle: {
    fontSize: '14px',
    fontWeight: '600',
    margin: '0 0 4px 0',
  },
  toastMessage: {
    fontSize: '13px',
    margin: 0,
    opacity: 0.95,
    lineHeight: 1.4,
  },
  dismissButton: {
    background: 'none',
    border: 'none',
    color: '#fff',
    cursor: 'pointer',
    fontSize: '14px',
    padding: '0 4px',
    opacity: 0.8,
  },
};
