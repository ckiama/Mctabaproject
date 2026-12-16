import { io } from 'socket.io-client';

const URL = 'http://localhost:3001';

export const socket = io(URL, {
  autoConnect: false, // We will connect manually when user joins
});
