import { logoutUser, sendAndWaitResponse, type IUser, clearList, appendTo, } from '../../index';
export async function handleLogout(
  socket: WebSocket,
  currentUser: IUser
): Promise<void> {
  try {
    // Используем сохраненный пароль или пустую строку, если пароль не сохранен
    const password = currentUser.password || '';
    const request = logoutUser(currentUser.login, password);
    const response = await sendAndWaitResponse(socket, request);
    const authorized = response.payload as IUser;
    // response.payload.user.isLogined

    if (response.type === 'USER_LOGOUT' && authorized.isLogined) {
      console.log(
        `✅ Пользователь ${currentUser.login} успешно вышел из системы`
      );

      // Закрываем WebSocket соединение
      if (socket && socket.readyState === WebSocket.OPEN) {
        socket.close();
        console.log('🔌 WebSocket соединение закрыто');
      }

      console.log('Пользователь вышел');
    }
  } catch (error) {
    console.error('❌ Ошибка при выходе из системы:', error);
  }
}

export function resetInterface(): void {
  clearList();
  appendTo();
}
