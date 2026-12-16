import { useState, useEffect, useRef } from 'react';
import { socket } from './socket';

function App() {
  const [username, setUsername] = useState('');
  const [joined, setJoined] = useState(false);
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState([]);
  const [users, setUsers] = useState([]);
  const [typingUsers, setTypingUsers] = useState([]);
  const messagesEndRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  useEffect(() => {
    // Listen for events
    socket.on('message-history', (history) => {
      setMessages(history);
    });

    socket.on('chat-message', (msg) => {
      setMessages((prev) => [...prev, msg]);
    });

    socket.on('system-message', (msg) => {
      setMessages((prev) => [...prev, { ...msg, system: true }]);
    });

    socket.on('user-list', (userList) => {
      setUsers(userList);
    });

    socket.on('typing-start', (username) => {
      setTypingUsers((prev) => {
        if (prev.includes(username)) return prev;
        return [...prev, username];
      });
    });

    socket.on('typing-stop', (username) => {
      setTypingUsers((prev) => prev.filter((u) => u !== username));
    });

    // Cleanup on unmount
    return () => {
      socket.off('message-history');
      socket.off('chat-message');
      socket.off('system-message');
      socket.off('user-list');
      socket.off('typing-start');
      socket.off('typing-stop');
    };
  }, []);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleJoin = (e) => {
    e.preventDefault();
    if (!username.trim()) return;

    socket.connect();
    socket.emit('user-join', username.trim());
    setJoined(true);
  };

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!message.trim()) return;

    socket.emit('chat-message', message.trim());
    socket.emit('typing-stop');
    setMessage('');
  };

  const handleTyping = (e) => {
    setMessage(e.target.value);

    // Emit typing-start
    socket.emit('typing-start');

    // Clear existing timeout
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    // Stop typing after 2 seconds of inactivity
    typingTimeoutRef.current = setTimeout(() => {
      socket.emit('typing-stop');
    }, 2000);
  };

  const formatTime = (timestamp) => {
    return new Date(timestamp).toLocaleTimeString('en-KE', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  // Join screen
  if (!joined) {
    return (
      <div style={styles.joinContainer}>
        <div style={styles.joinBox}>
          <h1 style={styles.title}>Mctaba Chat</h1>
          <p style={styles.subtitle}>Enter your name to join the conversation</p>
          <form onSubmit={handleJoin} style={styles.joinForm}>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Your name"
              style={styles.joinInput}
              autoFocus
            />
            <button type="submit" style={styles.joinButton}>
              Join Chat
            </button>
          </form>
        </div>
      </div>
    );
  }

  // Chat screen
  return (
    <div style={styles.chatContainer}>
      {/* Sidebar - Online Users */}
      <div style={styles.sidebar}>
        <h3 style={styles.sidebarTitle}>
          Online ({users.length})
        </h3>
        <ul style={styles.userList}>
          {users.map((user, index) => (
            <li key={index} style={styles.userItem}>
              <span style={styles.onlineDot}></span>
              {user} {user === username && '(you)'}
            </li>
          ))}
        </ul>
      </div>

      {/* Main Chat Area */}
      <div style={styles.chatMain}>
        {/* Header */}
        <div style={styles.chatHeader}>
          <h2 style={styles.chatTitle}>General Chat</h2>
          <span style={styles.connectionStatus}>Connected</span>
        </div>

        {/* Messages */}
        <div style={styles.messagesContainer}>
          {messages.map((msg, index) => {
            if (msg.system) {
              return (
                <div key={index} style={styles.systemMessage}>
                  {msg.text}
                </div>
              );
            }

            const isOwn = msg.username === username;
            return (
              <div
                key={msg.id || index}
                style={{
                  ...styles.messageRow,
                  justifyContent: isOwn ? 'flex-end' : 'flex-start',
                }}
              >
                <div
                  style={{
                    ...styles.messageBubble,
                    ...(isOwn ? styles.ownMessage : styles.otherMessage),
                  }}
                >
                  {!isOwn && (
                    <span style={styles.messageUsername}>{msg.username}</span>
                  )}
                  <p style={styles.messageText}>{msg.text}</p>
                  <span style={styles.messageTime}>
                    {formatTime(msg.timestamp)}
                  </span>
                </div>
              </div>
            );
          })}
          <div ref={messagesEndRef} />
        </div>

        {/* Typing Indicator */}
        {typingUsers.length > 0 && (
          <div style={styles.typingIndicator}>
            {typingUsers.length === 1
              ? `${typingUsers[0]} is typing...`
              : `${typingUsers.join(', ')} are typing...`}
          </div>
        )}

        {/* Message Input */}
        <form onSubmit={handleSendMessage} style={styles.messageForm}>
          <input
            type="text"
            value={message}
            onChange={handleTyping}
            placeholder="Type a message..."
            style={styles.messageInput}
            autoFocus
          />
          <button type="submit" style={styles.sendButton}>
            Send
          </button>
        </form>
      </div>
    </div>
  );
}

const styles = {
  joinContainer: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    height: '100vh',
    backgroundColor: '#f0f2f5',
    fontFamily: 'system-ui, -apple-system, sans-serif',
  },
  joinBox: {
    backgroundColor: '#fff',
    padding: '40px',
    borderRadius: '12px',
    boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
    textAlign: 'center',
    width: '360px',
  },
  title: {
    fontSize: '28px',
    fontWeight: 'bold',
    marginBottom: '8px',
    color: '#1a1a1a',
  },
  subtitle: {
    color: '#666',
    marginBottom: '24px',
    fontSize: '14px',
  },
  joinForm: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },
  joinInput: {
    padding: '12px 16px',
    fontSize: '16px',
    border: '1px solid #ddd',
    borderRadius: '8px',
    outline: 'none',
  },
  joinButton: {
    padding: '12px 16px',
    fontSize: '16px',
    backgroundColor: '#0066ff',
    color: '#fff',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    fontWeight: '600',
  },
  chatContainer: {
    display: 'flex',
    height: '100vh',
    fontFamily: 'system-ui, -apple-system, sans-serif',
  },
  sidebar: {
    width: '240px',
    backgroundColor: '#1a1a2e',
    color: '#fff',
    padding: '20px',
    borderRight: '1px solid #333',
  },
  sidebarTitle: {
    fontSize: '14px',
    textTransform: 'uppercase',
    letterSpacing: '1px',
    color: '#aaa',
    marginBottom: '16px',
  },
  userList: {
    listStyle: 'none',
    padding: 0,
    margin: 0,
  },
  userItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '8px 0',
    fontSize: '14px',
  },
  onlineDot: {
    width: '8px',
    height: '8px',
    borderRadius: '50%',
    backgroundColor: '#22c55e',
    display: 'inline-block',
  },
  chatMain: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    backgroundColor: '#f0f2f5',
  },
  chatHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '16px 24px',
    backgroundColor: '#fff',
    borderBottom: '1px solid #e0e0e0',
  },
  chatTitle: {
    fontSize: '18px',
    fontWeight: '600',
    margin: 0,
  },
  connectionStatus: {
    fontSize: '12px',
    color: '#22c55e',
    fontWeight: '500',
  },
  messagesContainer: {
    flex: 1,
    overflowY: 'auto',
    padding: '20px 24px',
  },
  systemMessage: {
    textAlign: 'center',
    color: '#888',
    fontSize: '13px',
    padding: '8px 0',
  },
  messageRow: {
    display: 'flex',
    marginBottom: '8px',
  },
  messageBubble: {
    maxWidth: '65%',
    padding: '10px 14px',
    borderRadius: '12px',
    position: 'relative',
  },
  ownMessage: {
    backgroundColor: '#0066ff',
    color: '#fff',
    borderBottomRightRadius: '4px',
  },
  otherMessage: {
    backgroundColor: '#fff',
    color: '#1a1a1a',
    borderBottomLeftRadius: '4px',
    boxShadow: '0 1px 2px rgba(0,0,0,0.1)',
  },
  messageUsername: {
    fontSize: '12px',
    fontWeight: '600',
    color: '#0066ff',
    display: 'block',
    marginBottom: '4px',
  },
  messageText: {
    margin: 0,
    fontSize: '14px',
    lineHeight: '1.4',
  },
  messageTime: {
    fontSize: '11px',
    opacity: 0.7,
    display: 'block',
    textAlign: 'right',
    marginTop: '4px',
  },
  typingIndicator: {
    padding: '4px 24px',
    fontSize: '13px',
    color: '#888',
    fontStyle: 'italic',
  },
  messageForm: {
    display: 'flex',
    gap: '8px',
    padding: '16px 24px',
    backgroundColor: '#fff',
    borderTop: '1px solid #e0e0e0',
  },
  messageInput: {
    flex: 1,
    padding: '12px 16px',
    fontSize: '14px',
    border: '1px solid #ddd',
    borderRadius: '24px',
    outline: 'none',
  },
  sendButton: {
    padding: '12px 24px',
    fontSize: '14px',
    backgroundColor: '#0066ff',
    color: '#fff',
    border: 'none',
    borderRadius: '24px',
    cursor: 'pointer',
    fontWeight: '600',
  },
};

export default App;
