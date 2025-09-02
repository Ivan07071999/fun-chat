import {
  appendTo,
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
    // const response = await sendAndWaitResponse(socket, request);
    // const authorized = response.payload as IUser;
    await sendAndWaitResponse(socket, request);

    // if (response.type === 'USER_LOGOUT' &&
    //    authorized.isLogined && socket && socket.readyState === WebSocket.OPEN) {
    //   socket.close();
    // }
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
}
