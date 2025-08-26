import {
  handleAuthResponse,
  loginUser,
  sendAndWaitResponse,
  getAllUsers,
  // renderUsersList,
  type AuthResponse,
} from '../../index';

export async function performLogin(
  socket: WebSocket,
  login: string,
  password: string
): Promise<void> {
  try {
    const request = loginUser(login, password);
    const response = await sendAndWaitResponse<AuthResponse>(socket, request);
    handleAuthResponse(response);

    // Если вход успешен, запрашиваем всех пользователей
    if (response.type === 'USER_LOGIN' && response.payload.user.isLogined) {
      try {
        const allUsers = await getAllUsers(socket);
        console.log('📋 Полный список пользователей:', allUsers);
        // renderUsersList(allUsers);
      } catch (error) {
        console.error('❌ Ошибка при получении списка пользователей:', error);
      }
    }
  } catch (error) {
    console.error('❌ Ошибка при входе в систему:', error);
  }
}
