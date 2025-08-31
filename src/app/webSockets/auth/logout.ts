import {
  appendTo,
  clearList,
  logoutUser,
  sendAndWaitResponse,
  type IUser,
} from '../../index';
export async function handleLogout(
  socket: WebSocket,
  currentUser: IUser
): Promise<void> {
  try {
    const password = currentUser.password || '';
    const request = logoutUser(currentUser.login, password);
    const response = await sendAndWaitResponse(socket, request);
    const authorized = response.payload as IUser;

    if (response.type === 'USER_LOGOUT' &&
       authorized.isLogined && socket && socket.readyState === WebSocket.OPEN) {
      socket.close();
    }
  } catch (error) {
    throw new Error(` Error logging out: ${error}`);
  }
}

export function resetInterface(): void {
  clearList();
  appendTo();
}
