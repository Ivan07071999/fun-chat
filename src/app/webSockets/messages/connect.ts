import {
  type IMessage,
  type IUser,
  addMessageToArea,
  setCurrentUser,
  setTargetUser,
  setWebSocket,
  setupMessageHandlers,
} from '../../index';

export async function establishConnection(
  socket: WebSocket,
  currentUser: IUser,
  targetUser: IUser
): Promise<IMessage[]> {
  // Шаг 1: Проверяем, что оба пользователя существуют и не совпадают
  if (!currentUser || !targetUser) {
    throw new Error('Один из пользователей не указан');
  }

  if (currentUser.login === targetUser.login) {
    throw new Error('Нельзя начать диалог с самим собой');
  }

  // Шаг 2: Формируем запрос на получение истории сообщений
  const request = {
    // Уникальный идентификатор запроса
    id: `msg_history_${Date.now()}`,
    // Тип запроса - получение истории сообщений с пользователем
    type: 'MSG_FROM_USER',
    // Данные запроса - логин целевого пользователя
    payload: {
      user: {
        login: targetUser.login,
      },
    },
  };

  // Шаг 3: Отправляем запрос на сервер через WebSocket
  socket.send(JSON.stringify(request));

  // Шаг 4: Ожидаем ответ от сервера
  return new Promise<IMessage[]>((resolve, reject) => {
    const timeout = setTimeout(() => {
      reject(new Error('Тайм-аут ожидания ответа от сервера'));
    }, 5000);

    const messageHandler = (event: MessageEvent) => {
      try {
        // Шаг 5: Парсим ответ от сервера
        const response = JSON.parse(event.data);

        // Шаг 6: Проверяем, что это ответ на наш запрос
        if (response.id === request.id) {
          clearTimeout(timeout);
          socket.removeEventListener('message', messageHandler);

          // Шаг 7: Обрабатываем успешный ответ
          if (response.type === 'MSG_FROM_USER') {
            // Возвращаем историю сообщений
            resolve(response.payload.messages);
          } else if (response.type === 'ERROR') {
            reject(new Error(response.payload.error));
          } else {
            reject(new Error('Неожиданный тип ответа от сервера'));
          }
        }
      } catch (error) {
        clearTimeout(timeout);
        socket.removeEventListener('message', messageHandler);
        reject(new Error(`Ошибка обработки ответа: ${error}`));
      }
    };

    socket.addEventListener('message', messageHandler);
  });
}

export async function handleUserClick(
  currentUser: IUser,
  targetUser: IUser,
  socket: WebSocket,
): Promise<void> {
  try {
    console.log(`👆 Нажатие на пользователя: ${targetUser.login}`);
    console.log(`👤 Текущий пользователь: ${currentUser.login}`);

    setCurrentUser(currentUser);
    setTargetUser(targetUser);
    setWebSocket(socket);

    const messageHistory = await establishConnection(
      socket,
      currentUser,
      targetUser
    );

    console.log(`📨 История сообщений с ${targetUser.login}:`, messageHistory);

    updateChatElement(targetUser);

    // Очищаем область чата
    const messageArea = document.querySelector(
      '.message-area'
    ) as HTMLDivElement;
    if (messageArea) {
      messageArea.innerHTML = '';

      // Добавляем историю сообщений
      for (const message of messageHistory) {
        const isOutgoing = message.from === currentUser.login;
        addMessageToArea(message, isOutgoing);
      }
    }

    // Настраиваем обработчики для отправки сообщений
    setupMessageHandlers(socket, targetUser);

    // Показываем область чата (если она была скрыта)
    const chatContainer = document.querySelector('.chat-container');
    if (chatContainer) {
      chatContainer.classList.remove('hidden');
    }

    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }

    console.log(`📨 История сообщений с ${targetUser.login}:`, messageHistory);
  } catch (error) {
    console.error('❌ Ошибка при начале диалога:', error.message);
    alert(`Ошибка: ${error.message}`);
  }
}

function updateChatElement(targetUser: IUser): void {
  const companionName =
    document.querySelector<HTMLHeadingElement>('.companion-name');
  const companionStatus =
    document.querySelector<HTMLSpanElement>('.companion-status');
  const areaText = document.querySelector<HTMLDivElement>('.message-area');

  const status = targetUser.isLogined ? 'Online' : 'Offline';

  if (companionName && companionStatus && areaText) {
    companionName.textContent = targetUser.login;
    companionStatus.textContent = status;
    areaText.textContent = '';
  }
}
