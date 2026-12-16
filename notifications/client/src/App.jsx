import { useState } from 'react';
import { NotificationProvider, useNotifications } from './context/NotificationContext';
import NotificationBell from './components/NotificationBell';
import ToastNotification from './components/ToastNotification';

const CURRENT_USER_ID = 'user-123';

function Dashboard() {
  const { preferences, updatePreferences } = useNotifications();
  const [customAmount, setCustomAmount] = useState(2500);
  const [customPhone, setCustomPhone] = useState('0712345678');
  const [customMsg, setCustomMsg] = useState('Is this product still in stock?');

  const triggerPayment = async (status = 'success') => {
    await fetch('http://localhost:3001/api/test/payment', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        merchantId: CURRENT_USER_ID,
        amount: Number(customAmount),
        phone: customPhone,
        type: status === 'success' ? 'payment_received' : 'payment_failed',
      }),
    });
  };

  const triggerMessage = async () => {
    await fetch('http://localhost:3001/api/test/message', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        merchantId: CURRENT_USER_ID,
        sender: 'Ochieng',
        content: customMsg,
      }),
    });
  };

  const triggerSystem = async () => {
    await fetch('http://localhost:3001/api/test/system', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        merchantId: CURRENT_USER_ID,
        title: 'Scheduled Maintenance',
        message: 'System upgrade scheduled at 2:00 AM EAT tonight',
      }),
    });
  };

  return (
    <div style={styles.page}>
      {/* Navigation Bar */}
      <nav style={styles.navbar}>
        <div style={styles.logoGroup}>
          <span style={styles.logoBadge}>PayLink</span>
          <span style={styles.subTitle}>Real-Time Notification Hub</span>
        </div>
        <div style={styles.navRight}>
          <button
            onClick={() => updatePreferences({ ...preferences, sound: !preferences.sound })}
            style={{
              ...styles.soundToggle,
              backgroundColor: preferences.sound ? '#e0f2fe' : '#fee2e2',
              color: preferences.sound ? '#0369a1' : '#b91c1c',
            }}
            title="Toggle Sound"
          >
            {preferences.sound ? '🔊 Sound On' : '🔇 Muted'}
          </button>
          <NotificationBell />
          <span style={styles.username}>Wanjiku (Merchant)</span>
        </div>
      </nav>

      {/* Dashboard Content */}
      <main style={styles.main}>
        <section style={styles.welcomeCard}>
          <h2 style={styles.welcomeHeading}>PayLink Merchant Dashboard</h2>
          <p style={styles.description}>
            Live demonstration of real-time event notifications powered by Express, Socket.IO,
            Prisma, and SQLite. Test transactions, customer chat messages, and system alerts below.
          </p>
        </section>

        {/* Simulator Panel */}
        <section style={styles.panel}>
          <h3 style={styles.panelTitle}>Event Trigger Simulation</h3>

          <div style={styles.grid}>
            {/* Payment simulator */}
            <div style={styles.card}>
              <h4 style={styles.cardTitle}>💰 M-Pesa Payment Simulation</h4>
              <label style={styles.inputLabel}>
                Amount (KES):
                <input
                  type="number"
                  value={customAmount}
                  onChange={(e) => setCustomAmount(e.target.value)}
                  style={styles.input}
                />
              </label>
              <label style={styles.inputLabel}>
                Customer Phone:
                <input
                  type="text"
                  value={customPhone}
                  onChange={(e) => setCustomPhone(e.target.value)}
                  style={styles.input}
                />
              </label>
              <div style={styles.btnRow}>
                <button
                  style={{ ...styles.btn, backgroundColor: '#22c55e' }}
                  onClick={() => triggerPayment('success')}
                >
                  Receive Payment
                </button>
                <button
                  style={{ ...styles.btn, backgroundColor: '#ef4444' }}
                  onClick={() => triggerPayment('fail')}
                >
                  Fail Payment
                </button>
              </div>
            </div>

            {/* Message Simulator */}
            <div style={styles.card}>
              <h4 style={styles.cardTitle}>💬 Customer Message</h4>
              <label style={styles.inputLabel}>
                Message Preview:
                <input
                  type="text"
                  value={customMsg}
                  onChange={(e) => setCustomMsg(e.target.value)}
                  style={styles.input}
                />
              </label>
              <button
                style={{ ...styles.btn, backgroundColor: '#3b82f6', marginTop: '14px' }}
                onClick={triggerMessage}
              >
                Send Message Event
              </button>
            </div>

            {/* System Notification */}
            <div style={styles.card}>
              <h4 style={styles.cardTitle}>🔔 System Announcement</h4>
              <p style={{ fontSize: '13px', color: '#666', margin: '0 0 16px 0' }}>
                Simulate broadcast maintenance and account security updates.
              </p>
              <button
                style={{ ...styles.btn, backgroundColor: '#6366f1' }}
                onClick={triggerSystem}
              >
                Send System Notice
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* Toast notifications appear in top-right */}
      <ToastNotification />
    </div>
  );
}

function App() {
  return (
    <NotificationProvider userId={CURRENT_USER_ID}>
      <Dashboard />
    </NotificationProvider>
  );
}

const styles = {
  page: {
    fontFamily: 'Inter, system-ui, -apple-system, sans-serif',
    minHeight: '100vh',
    backgroundColor: '#f8fafc',
    color: '#1e293b',
  },
  navbar: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '14px 28px',
    backgroundColor: '#ffffff',
    borderBottom: '1px solid #e2e8f0',
    boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
  },
  logoGroup: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  },
  logoBadge: {
    fontSize: '20px',
    fontWeight: '800',
    color: '#0f172a',
    letterSpacing: '-0.5px',
  },
  subTitle: {
    fontSize: '13px',
    color: '#64748b',
    borderLeft: '1px solid #cbd5e1',
    paddingLeft: '10px',
  },
  navRight: {
    display: 'flex',
    alignItems: 'center',
    gap: '20px',
  },
  soundToggle: {
    border: 'none',
    padding: '6px 12px',
    borderRadius: '20px',
    fontSize: '12px',
    fontWeight: '600',
    cursor: 'pointer',
  },
  username: {
    fontSize: '14px',
    fontWeight: '500',
    color: '#334155',
  },
  main: {
    padding: '36px 24px',
    maxWidth: '960px',
    margin: '0 auto',
  },
  welcomeCard: {
    backgroundColor: '#ffffff',
    padding: '28px',
    borderRadius: '12px',
    border: '1px solid #e2e8f0',
    marginBottom: '28px',
  },
  welcomeHeading: {
    fontSize: '22px',
    fontWeight: '700',
    margin: '0 0 10px 0',
  },
  description: {
    fontSize: '14px',
    lineHeight: 1.6,
    color: '#64748b',
    margin: 0,
  },
  panel: {
    backgroundColor: '#ffffff',
    padding: '24px',
    borderRadius: '12px',
    border: '1px solid #e2e8f0',
  },
  panelTitle: {
    fontSize: '17px',
    fontWeight: '600',
    margin: '0 0 18px 0',
    color: '#0f172a',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
    gap: '20px',
  },
  card: {
    padding: '18px',
    backgroundColor: '#f8fafc',
    borderRadius: '8px',
    border: '1px solid #e2e8f0',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between',
  },
  cardTitle: {
    fontSize: '15px',
    fontWeight: '600',
    margin: '0 0 12px 0',
    color: '#334155',
  },
  inputLabel: {
    fontSize: '12px',
    fontWeight: '500',
    color: '#475569',
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
    marginBottom: '10px',
  },
  input: {
    padding: '8px 10px',
    borderRadius: '6px',
    border: '1px solid #cbd5e1',
    fontSize: '13px',
    outline: 'none',
  },
  btnRow: {
    display: 'flex',
    gap: '10px',
    marginTop: '10px',
  },
  btn: {
    flex: 1,
    padding: '10px',
    color: '#fff',
    border: 'none',
    borderRadius: '6px',
    fontSize: '13px',
    fontWeight: '600',
    cursor: 'pointer',
  },
};

export default App;
