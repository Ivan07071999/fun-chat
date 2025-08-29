import {
  type IMessage,
  type IUser,
  addMessageToArea,
  getMessages,
  saveMessage,
  sendReadReceipt,
  sendReadReceiptsForActiveDialog,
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

            sendReadReceiptsForActiveDialog();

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
  socket: WebSocket
): Promise<void> {
  try {
    console.log(`👆 Нажатие на пользователя: ${targetUser.login}`);
    console.log(`👤 Текущий пользователь: ${currentUser.login}`);

    // Устанавливаем текущего пользователя и собеседника
    setCurrentUser(currentUser);
    setTargetUser(targetUser);
    setWebSocket(socket);

    // Отправляем уведомление о том, что мы открыли чат
    const chatActiveRequest = {
      id: `chat_active_${Date.now()}`,
      type: 'CHAT_ACTIVE',
      payload: {
        user: currentUser.login,
        withUser: targetUser.login,
      },
    };
    socket.send(JSON.stringify(chatActiveRequest));

    // Устанавливаем связь между пользователями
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

      // Используем requestAnimationFrame для оптимизации рендеринга
      requestAnimationFrame(() => {
        // Добавляем историю сообщений
        for (const message of messageHistory) {
          const isOutgoing = message.from === currentUser.login;
          addMessageToArea(message, isOutgoing);

          // Если это входящее сообщение и
          //  оно не прочитано, отправляем уведомление о прочтении
          if (!isOutgoing && !message.status.isReaded) {
            console.log(
              `📖 Отправка уведомления о прочтении сообщения: ${message.id}`
            );
            // Используем setTimeout, чтобы не блокировать UI
            setTimeout(() => {
              console.log(message.id, 'ID СЩЩБЩЕНИЯЯЯЯЯЯЯ');
              sendReadReceipt(message.id);
            }, 0);
          }
        }
      });
    }

    // Настраиваем обработчики для отправки сообщений
    setupMessageHandlers(socket, targetUser);

    // Показываем область чата
    const chatContainer = document.querySelector('.chat-container');
    if (chatContainer) {
      chatContainer.classList.remove('hidden');
    }

    if ('Notification' in globalThis && Notification.permission === 'default') {
      Notification.requestPermission();
    }

    console.log(`📨 История сообщений с ${targetUser.login}:`, messageHistory);
  } catch (error) {
    console.error('❌ Ошибка при начале диалога:', error.message);
    alert(`Ошибка: ${error.message}`);
  }
}

function updateChatElement(targetUserParameter: IUser): void {
  const companionName =
    document.querySelector<HTMLHeadingElement>('.companion-name');
  const companionStatus =
    document.querySelector<HTMLSpanElement>('.companion-status');
  const areaText = document.querySelector<HTMLDivElement>('.message-area');
  const status = targetUserParameter.isLogined ? 'Online' : 'Offline';

  if (companionName && companionStatus && areaText) {
    companionName.textContent = targetUserParameter.login;
    companionStatus.textContent = status;
    areaText.textContent = '';
  }
  console.log(targetUserParameter.isLogined, 'Статус пользователя');
}
