import { logoutUser, sendAndWaitResponse, updateUserStatus, type IUser } from '../../index';

export async function handleLogout(
  socket: WebSocket,
  currentUser: IUser
): Promise<void> {
  try {
    // Формируем запрос на выход с пустым паролем (как в серверном коде)
    const request = logoutUser(currentUser.login, '');
    const response = await sendAndWaitResponse(socket, request);

    if (response.type === 'USER_LOGOUT' && !response.payload.user.isLogined) {
      console.log(
        `✅ Пользователь ${currentUser.login} успешно вышел из системы`
      );

      console.log('тут');

      // Обновляем интерфейс
      updateUserStatus(currentUser.login, false);
      resetInterface();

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

export function resetInterface(): void {
  // Скрываем чат
  const chatContainer = document.querySelector('#app') as HTMLElement;
  if (chatContainer) {
    chatContainer.innerHTML = '';
  }

  // Показываем форму входа
  const loginForm = document.querySelector('.form') as HTMLElement;
  if (loginForm) {
    loginForm.classList.remove('hidden');
  }

  // Очищаем список пользователей
  const userList = document.querySelector('#users') as HTMLElement;
  if (userList) {
    userList.innerHTML = '';
  }
}

// export function updateUserStatus(userLogin: string, isLogined: boolean): void {
//   // Обновляем статус в списке пользователей
//   const userItems = document.querySelectorAll('.user-item');
//   for (const item of userItems) {
//     const userNameElement = item.querySelector('.user-name');
//     if (userNameElement && userNameElement.textContent === userLogin) {
//       const statusIndicator = item.querySelector('.status-indicator');
//       if (statusIndicator) {
//         statusIndicator.classList.remove('status-online', 'status-offline');
//         const statusClass = isLogined ? 'status-online' : 'status-offline';
//         statusIndicator.classList.add(statusClass);
//       }
//     }
//   }

//   // Обновляем статус в информации о собеседнике
//   const companionStatus = document.querySelector('.companion-status');
//   if (companionStatus) {
//     const companionName = document.querySelector('.companion-name');
//     if (companionName && companionName.textContent === userLogin) {
//       companionStatus.classList.remove('status-online', 'status-offline');
//       const statusClass = isLogined ? 'status-online' : 'status-offline';
//       companionStatus.classList.add(statusClass);
//       companionStatus.textContent = isLogined ? 'Онлайн' : 'Офлайн';
//     }
//   }
// }

export function renderCompanionStatus(): void {
  const status = document.querySelector('.companion-status') as HTMLSpanElement;
  if (status) {
    status.textContent = 'Offline';
  }
}

// Функция для сброса глобального состояния
// export function resetAppState(): void {
//   // Сбрасываем глобальные переменные
//   if (setCurrentUser !== undefined) {
//     setCurrentUser(null);
//   }
//   if (setTargetUser !== undefined) {
//     setTargetUser(null);
//   }
//   if (setWebSocket !== undefined) {
//     setWebSocket(null);
//   }
// }
