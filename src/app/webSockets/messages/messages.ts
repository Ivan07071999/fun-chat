import { currentUser, saveMessage, socket, type IMessage, type IUser } from '../../index';

export async function sendMessage(
  socket: WebSocket,
  currentUser: IUser,
  targetUser: IUser
): Promise<void> {
  const textArea = document.querySelector(
    '.text-area_input'
  ) as HTMLTextAreaElement;
  const messageArea = document.querySelector('.message-area') as HTMLDivElement;

  if (!textArea || !messageArea) {
    console.error('❌ Не найдены элементы для отправки сообщения');
    return;
  }

  const text = textArea.value.trim();
  if (!text) {
    return; // Не отправляем пустые сообщения
  }

  try {
    // Формируем запрос на отправку сообщения
    const request = {
      id: `msg_send_${Date.now()}`,
      type: 'MSG_SEND',
      payload: {
        message: {
          to: targetUser.login,
          text: text,
        },
      },
    };

    // Создаем объект сообщения для сохранения
    const messageObject: IMessage = {
      id: request.id,
      from: currentUser.login,
      to: targetUser.login,
      text: text,
      datetime: Date.now(),
      status: {
        isDelivered: false,
        isReaded: false,
        isEdited: false,
      },
    };

    console.log('📤 Отправка сообщения:', request);

    // Сохраняем сообщение в хранилище
    saveMessage(messageObject);

    // Отправляем сообщение на сервер
    socket.send(JSON.stringify(request));

    // Очищаем поле ввода
    textArea.value = '';

    // Добавляем сообщение в область чата (оптимистичное обновление)
    addMessageToArea(messageObject, true);

    console.log(`✅ Сообщение отправлено ${targetUser.login}: ${text}`);
  } catch (error) {
    console.error('❌ Ошибка при отправке сообщения:', error);
    alert(`Ошибка отправки: ${error.message}`);
  }
}

export function addMessageToArea(
  message: IMessage,
  isOutgoing: boolean = false
): void {
  console.log('📨 Добавление сообщения в область чата:', message);
  console.log('🔄 isOutgoing:', isOutgoing);

  const messageArea = document.querySelector('.message-area') as HTMLDivElement;
  if (!messageArea) {
    console.error('❌ Область для сообщений не найдена');
    return;
  }

  const messageElement = document.createElement('div');
  messageElement.className = `message ${isOutgoing ? 'outgoing' : 'incoming'}`;
  messageElement.dataset.messageId = message.id;

  // Текст сообщения
  const textElement = document.createElement('div');
  textElement.className = 'message-text';
  textElement.textContent = message.text;

  // Время сообщения
  const timeElement = document.createElement('div');
  timeElement.className = 'message-time';
  timeElement.textContent = new Date(message.datetime).toLocaleTimeString();

  messageElement.append(textElement, timeElement);

  // Статус сообщения (для исходящих)
  if (isOutgoing) {
    const statusElement = document.createElement('div');
    statusElement.className = 'message-status';

    if (message.status.isReaded) {
      statusElement.textContent = '✓✓';
      statusElement.classList.add('readed');
    } else if (message.status.isDelivered) {
      statusElement.textContent = '✓';
      statusElement.classList.add('delivered');
    } else {
      statusElement.textContent = '⏳';
    }

    messageElement.append(statusElement);
  }

  // Кнопка удаления (для своих сообщений)
  if (isOutgoing) {
    const deleteButton = document.createElement('button');
    deleteButton.className = 'delete-button';
    deleteButton.textContent = '✕';
    deleteButton.addEventListener('click', () => {
      deleteMessage(message.id);
    });
    messageElement.append(deleteButton);
  }

  messageArea.append(messageElement);

  // Прокручиваем чат вниз
  messageArea.scrollTop = messageArea.scrollHeight;

  // Анимация появления
  messageElement.style.opacity = '0';
  messageElement.style.transform = 'translateY(10px)';

  setTimeout(() => {
    messageElement.style.transition = 'all 0.3s ease';
    messageElement.style.opacity = '1';
    messageElement.style.transform = 'translateY(0)';
  }, 10);

  console.log('✅ Сообщение добавлено в область чата');
}

// Функция для удаления сообщения
export async function deleteMessage(messageId: string): Promise<void> {
  if (!socket || !currentUser) {
    console.error('❌ Нет активного соединения или пользователя');
    return;
  }

  try {
    const request = {
      id: `msg_delete_${Date.now()}`,
      type: 'MSG_DELETE',
      payload: {
        message: {
          id: messageId,
        },
      },
    };

    // Отправляем запрос на удаление
    socket.send(JSON.stringify(request));

    // Находим элемент сообщения и помечаем как удаленное
    const messageElement = document.querySelector<HTMLElement>(
      `[data-message-id="${messageId}"]`
    );
    if (messageElement) {
      messageElement.style.opacity = '0.5';
      messageElement.style.textDecoration = 'line-through';

      // Добавляем индикатор удаления
      const deleteIndicator = document.createElement('span');
      deleteIndicator.classList.add('deleted-indicator');
      deleteIndicator.textContent = ' (удалено)';
      messageElement.append(deleteIndicator);
    }

    console.log(`✅ Запрос на удаление сообщения отправлен`);
  } catch (error) {
    console.error('❌ Ошибка при удалении сообщения:', error);
    alert(`Ошибка удаления: ${error.message}`);
  }
}

export function setupMessageHandlers(
  socket: WebSocket,
  targetUser: IUser
): void {
  const textArea = document.querySelector(
    '.text-area_input'
  ) as HTMLTextAreaElement;
  const sendButton = document.querySelector(
    '.button-message'
  ) as HTMLButtonElement;

  if (!textArea) {
    console.error('❌ Не найдено поле ввода сообщения');
    return;
  }

  // Обработчик нажатия Enter (без Shift)
  textArea.addEventListener('keydown', event => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      sendMessage(socket, currentUser, targetUser);
    }
  });

  // Обработчик кнопки отправки
  if (sendButton) {
    sendButton.addEventListener('click', () => {
      sendMessage(socket, currentUser, targetUser);
    });
  }
}
