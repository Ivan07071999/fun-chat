import {
  handleAuthResponse,
  loginUser,
  sendAndWaitResponse,
  getAllUsers,
  // renderUsersList,
  type AuthResponse,
  handlingErrors,
} from '../../index';

export async function performLogin(
  socket: WebSocket,
  login: string,
  password: string
): Promise<boolean> {
  try {
    const request = loginUser(login, password);
    const response = await sendAndWaitResponse<AuthResponse>(socket, request);
    handleAuthResponse(response);

    if (response.type === 'ERROR') {
      console.error('❌ Ошибка аутентификации:', response.payload.error);

      // Вызываем обработчик ошибок, который покажет alert пользователю
      handlingErrors(response.payload.error);

      // Возвращаем false, чтобы предотвратить вход в чат
      return false;
    }

    // Если вход успешен, запрашиваем всех пользователей
    if (response.type === 'USER_LOGIN' && response.payload.user.isLogined) {
      try {
        const allUsers = await getAllUsers(socket);
        console.log('📋 Полный список пользователей:', allUsers);
      } catch (error) {
        console.error('❌ Ошибка при получении списка пользователей:', error);
        return false;
      }
    }
  } catch (error) {
    console.error('❌ Ошибка при входе в систему:', error);
    return false;
  }
  return true;
}
