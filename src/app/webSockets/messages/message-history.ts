import {
  createMessageElement,
  currentUser,
  socket,
  type IMessage,
} from '../../index';

export function requestMessageHistory(userLogin: string): void {
  try {
    // Проверяем состояние WebSocket соединения
    if (!socket || socket.readyState !== WebSocket.OPEN) {
      new Error('WebSocket соединение не установлено или не активно');
      return;
    }

    // Проверяем валидность логина
    if (
      !userLogin ||
      typeof userLogin !== 'string' ||
      userLogin.trim() === ''
    ) {
      new Error('Невалидный логин пользователя');
      return;
    }

    // Генерируем уникальный ID запроса
    const requestId =
     `msg_history_${Date.now()}_${Math.random().toString(36).slice(2, 11)}`;

    // Формируем запрос в соответствии со спецификацией
    const request = {
      id: requestId,
      type: 'MSG_FROM_USER',
      payload: {
        user: {
          login: userLogin.trim(),
        },
      },
    };

    console.log('📤 Отправка запроса истории сообщений:', request);

    // Отправляем запрос на сервер
    socket.send(JSON.stringify(request));
  } catch (error) {
    throw new Error (`Error sending request: ${error}`);
  }
}

export function renderMessageHistory(messagesArray: IMessage[]): void {
  const messages = messagesArray;
  const chatArea = document.querySelector<HTMLDivElement>('.message-area');
  if (chatArea) {
    chatArea.innerHTML = '';
    for (const message of messages) {
      const isOutgoing = currentUser?.login === message.from;
      const generatedMessage = createMessageElement(message, isOutgoing);
      chatArea.append(generatedMessage);
    }
    chatArea.scrollTop = chatArea.scrollHeight;
  }
}
