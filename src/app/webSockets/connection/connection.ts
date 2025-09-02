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

    webSockets.addEventListener('close', event => {
      clearTimeout(connectionTimeout);
      if (event.code !== 1000) {
        // reconnect();
      }
    });
    webSockets.addEventListener('message', event => {
      const dataString = event.data.toString();
      console.log(' Получено сообщение от сервера:', JSON.parse(dataString));
    });
  });
}

// export function reconnect(): void {
//   connectToServer()
//     .then(socket => {
//       setWebSocket(socket);
//       setupWebSocketMessageHandler(socket);
//       if (currentUser) {
//         afterLogin(/* socket, currentUser*/);
//       }
//     })
//     .catch((error) => {
//       setTimeout(reconnect, 5000);
//       throw new Error(`Reconnection error: ${error}`);
//     });
// }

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
    socket.close();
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
