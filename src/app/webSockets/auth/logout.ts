import {
  appendTo,
  checkWebSocketConnection,
  clearList,
  logoutUser,
  sendAndWaitResponse,
  setCurrentUser,
  setTargetUser,
  setWebSocket,
  type IUser,
} from '../../index';
export async function handleLogout(
  socket: WebSocket,
  currentUser: IUser
): Promise<void> {
  try {
    const password = currentUser.password || '';
    const request = logoutUser(currentUser.login, password);
    await sendAndWaitResponse(socket, request);
  } catch (error) {
    throw new Error(` Error logging out: ${error}`);
  }
}

export function resetInterface(ws: WebSocket): void {
  if (ws && ws.readyState === WebSocket.OPEN) {
    ws.close(1000, 'Page reload');
  }

  setWebSocket(null);
  setCurrentUser(null);
  setTargetUser(null);
  clearList();
  appendTo();
  checkWebSocketConnection();
}
