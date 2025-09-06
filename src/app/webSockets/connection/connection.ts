import { type IUser } from '../../index';

export function connectToServer(): Promise<WebSocket> {
  return new Promise((resolve, reject) => {
    const webSockets = new WebSocket('ws://localhost:4000');

    const connectionTimeout = setTimeout(() => {
      if (webSockets.readyState !== WebSocket.OPEN) {
        webSockets.close();
        reject(new Error('Connection timeout'));
      }
    }, 5000);

    webSockets.addEventListener('open', () => {
      clearTimeout(connectionTimeout);
      resolve(webSockets);
    });

    webSockets.addEventListener('error', error => {
      clearTimeout(connectionTimeout);
      reject(error);
    });
  });
}

export let currentUser: IUser | null = null;
export let targetUser: IUser | null = null;
export let socket: WebSocket | null = null;
export let beforeUnloadCleanup: (() => void) | null = null;

export function setCurrentUser(user: IUser | null): void {
  currentUser = user;
}

export function setTargetUser(user: IUser | null): void {
  targetUser = user;
}

export function setWebSocket(ws: WebSocket | null): void {
  if (beforeUnloadCleanup) {
    beforeUnloadCleanup();
    beforeUnloadCleanup = null;
  }

  if (socket && socket.readyState === WebSocket.OPEN) {
    socket.close(1000, 'Switching user');
  }

  socket = ws;

  if (ws) {
    beforeUnloadCleanup = setupBeforeUnloadHandler(ws);
  }
}

function setupBeforeUnloadHandler(socket: WebSocket): () => void {
  const handler = () => {
    if (socket && socket.readyState === WebSocket.OPEN) {
      socket.close(1000, 'Page reload');
    }
  };

  window.addEventListener('beforeunload', handler);

  return () => {
    window.removeEventListener('beforeunload', handler);
  };
}

export function checkWebSocketConnection(): boolean {
  if (!socket) {
    return false;
  }
  if (socket.readyState !== WebSocket.OPEN) {
    return false;
  }
  return true;
}
