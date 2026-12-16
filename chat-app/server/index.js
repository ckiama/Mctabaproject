const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: 'http://localhost:5173',
    methods: ['GET', 'POST'],
  },
});

// Track connected users: { socketId: { username, joinedAt } }
const users = new Map();

// Store recent messages (in production, use a database)
const messages = [];
const MAX_MESSAGES = 100;

io.on('connection', (socket) => {
  console.log(`Socket connected: ${socket.id}`);

  // Handle user joining the chat
  socket.on('user-join', (username) => {
    // Store user info
    users.set(socket.id, {
      username,
      joinedAt: new Date().toISOString(),
    });

    // Join the main chat room
    socket.join('main-room');

    // Send existing messages to the new user
    socket.emit('message-history', messages);

    // Tell everyone (including the new user) about the updated user list
    const userList = Array.from(users.values()).map((u) => u.username);
    io.to('main-room').emit('user-list', userList);

    // Announce the new user to everyone except them
    socket.to('main-room').emit('system-message', {
      text: `${username} joined the chat`,
      timestamp: new Date().toISOString(),
    });

    console.log(`${username} joined. Total users: ${users.size}`);
  });

  // Handle chat messages
  socket.on('chat-message', (text) => {
    const user = users.get(socket.id);
    if (!user) return; // Ignore messages from users who have not joined

    const message = {
      id: Date.now().toString(),
      username: user.username,
      text,
      timestamp: new Date().toISOString(),
    };

    // Store the message
    messages.push(message);
    if (messages.length > MAX_MESSAGES) {
      messages.shift(); // Remove oldest message
    }

    // Send to everyone in the room (including sender)
    io.to('main-room').emit('chat-message', message);
  });

  // Handle typing indicator
  socket.on('typing-start', () => {
    const user = users.get(socket.id);
    if (!user) return;
    socket.to('main-room').emit('typing-start', user.username);
  });

  socket.on('typing-stop', () => {
    const user = users.get(socket.id);
    if (!user) return;
    socket.to('main-room').emit('typing-stop', user.username);
  });

  // Handle disconnection
  socket.on('disconnect', () => {
    const user = users.get(socket.id);
    if (user) {
      users.delete(socket.id);

      // Update user list for everyone
      const userList = Array.from(users.values()).map((u) => u.username);
      io.to('main-room').emit('user-list', userList);

      // Announce departure
      io.to('main-room').emit('system-message', {
        text: `${user.username} left the chat`,
        timestamp: new Date().toISOString(),
      });

      console.log(`${user.username} disconnected. Total users: ${users.size}`);
    }
  });
});

app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    connections: io.engine.clientsCount,
    users: users.size,
  });
});

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log(`Chat server running on http://localhost:${PORT}`);
});
