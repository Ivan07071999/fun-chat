import {
  type IMessage,
  type IUser,
  addMessageToArea,
  getMessages,
  saveMessage,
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

  console.log(
    `🔍 Установка связи между ${currentUser.login} и ${targetUser.login}`
  );

  // Сначала проверяем, есть ли сообщения в хранилище
  const storedMessages = getMessages(currentUser.login, targetUser.login);
  console.log('📦 Сообщения в хранилище:', storedMessages);

  // Если в хранилище есть сообщения, возвращаем их
  if (storedMessages.length > 0) {
    console.log('✅ Возвращаем сообщения из хранилища');
    return storedMessages;
  }

  console.log('📡 Запрашиваем сообщения с сервера');

  // Если сообщений нет, запрашиваем с сервера
  const request = {
    id: `msg_history_${Date.now()}`,
    type: 'MSG_FROM_USER',
    payload: {
      user: {
        login: targetUser.login,
      },
    },
  };

  socket.send(JSON.stringify(request));

  return new Promise<IMessage[]>((resolve, reject) => {
    const timeout = setTimeout(() => {
      reject(new Error('Тайм-аут ожидания ответа от сервера'));
    }, 5000);

    const messageHandler = (event: MessageEvent) => {
      try {
        const response = JSON.parse(event.data);

        if (response.id === request.id) {
          clearTimeout(timeout);
          socket.removeEventListener('message', messageHandler);

          if (response.type === 'MSG_FROM_USER') {
            console.log(
              '📨 Получены сообщения с сервера:',
              response.payload.messages
            );

            // Сохраняем полученные сообщения в хранилище
            for (const message of response.payload.messages) {
              saveMessage(message);
            }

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
  currentUserParam: IUser,
  targetUserParam: IUser,
  socketParam: WebSocket
): Promise<void> {
  try {
    console.log(`👆 Нажатие на пользователя: ${targetUserParam.login}`);
    console.log(`👤 Текущий пользователь: ${currentUserParam.login}`);

    // Устанавливаем текущего пользователя и собеседника
    setCurrentUser(currentUserParam);
    setTargetUser(targetUserParam);
    setWebSocket(socketParam);

    // Устанавливаем связь между пользователями
    const messageHistory = await establishConnection(
      socketParam,
      currentUserParam,
      targetUserParam
    );

    console.log(
      `📨 История сообщений с ${targetUserParam.login}:`,
      messageHistory
    );

    updateChatElement(targetUserParam);

    // Очищаем область чата
    const messageArea = document.querySelector(
      '.message-area'
    ) as HTMLDivElement;
    if (messageArea) {
      messageArea.innerHTML = '';

      // Добавляем историю сообщений
      for (const message of messageHistory) {
        const isOutgoing = message.from === currentUserParam.login;
        addMessageToArea(message, isOutgoing);
      }
    }

    // Настраиваем обработчики для отправки сообщений
    setupMessageHandlers(socketParam, targetUserParam);

    // Показываем область чата
    const chatContainer = document.querySelector('.message-area');
    if (chatContainer) {
      chatContainer.classList.remove('hidden');
    }

    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }

    console.log(
      `📨 История сообщений с ${targetUserParam.login}:`,
      messageHistory
    );
  } catch (error) {
    console.error('❌ Ошибка при начале диалога:', error.message);
    alert(`Ошибка: ${error.message}`);
  }
}

function updateChatElement(targetUserParam: IUser): void {
  const companionName =
    document.querySelector<HTMLHeadingElement>('.companion-name');
  const companionStatus =
    document.querySelector<HTMLSpanElement>('.companion-status');
  const areaText = document.querySelector<HTMLDivElement>('.message-area');
  const status = targetUserParam.isLogined ? 'Online' : 'Offline';

  if (companionName && companionStatus && areaText) {
    companionName.textContent = targetUserParam.login;
    companionStatus.textContent = status;
    areaText.textContent = '';
  }
}
