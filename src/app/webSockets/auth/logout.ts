import { logoutUser, sendAndWaitResponse, updateUserStatus, type IUser, clearList, appendTo, } from '../../index';
export async function handleLogout(
  socket: WebSocket,
  currentUser: IUser
): Promise<void> {
  try {
    // Используем сохраненный пароль или пустую строку, если пароль не сохранен
    const password = currentUser.password || '';
    const request = logoutUser(currentUser.login, password);
    const response = await sendAndWaitResponse(socket, request);

    if (response.type === 'USER_LOGOUT' && !response.payload.user.isLogined) {
      console.log(
        `✅ Пользователь ${currentUser.login} успешно вышел из системы`
      );

      // Обновляем интерфейс
      updateUserStatus(currentUser.login, false);
      resetInterface();

      // Закрываем WebSocket соединение
      if (socket && socket.readyState === WebSocket.OPEN) {
        socket.close();
        console.log('🔌 WebSocket соединение закрыто');
      }

      // Сбрасываем глобальные переменные
      // resetAppState();

      console.log('Пользователь вышел');
    } else if (response.type === 'ERROR') {
      console.error(`❌ Ошибка при выходе: ${response.payload.error}`);
    }
  } catch (error) {
    console.error('❌ Ошибка при выходе из системы:', error);
  }
}

export function renderCompanionStatus(): void {
  const status = document.querySelector('.companion-status') as HTMLSpanElement;
  if (status) {
    status.textContent = 'Ofgdsdgsdfline';
  }
}

function resetInterface(): void {
  clearList();
  appendTo();
}
