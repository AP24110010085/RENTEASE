import { io } from 'socket.io-client';

const ENDPOINT = import.meta.env.MODE === 'production' ? '/' : 'http://localhost:5001';

export const socket = io(ENDPOINT, {
  autoConnect: false, // Connect manually when user is authenticated
});
