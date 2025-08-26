import type { IMessage, IUser } from '../../types';

export async function sendMessage(
  socket: WebSocket,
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

    // Отправляем сообщение на сервер
    socket.send(JSON.stringify(request));

    // Очищаем поле ввода
    textArea.value = '';

    // Добавляем сообщение в область чата (оптимистичное обновление)
    addMessageToArea(
      {
        id: request.id,
        from: 'current_user', // Замените на логин текущего пользователя
        to: targetUser.login,
        text: text,
        datetime: Date.now(),
        status: {
          isDelivered: false,
          isReaded: false,
          isEdited: false,
        },
      },
      true
    );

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
  const messageArea = document.querySelector('.message-area') as HTMLDivElement;
  if (!messageArea) return;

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

  messageElement.append(textElement);
  messageElement.append(timeElement);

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
}

// export function addMessageToArea(
//   message: IMessage,
//   isOutgoing: boolean = false
// ): void {
//   const messageArea = document.querySelector('.message-area') as HTMLDivElement;
//   if (!messageArea) return;

//   const messageElement = document.createElement('div');
//   messageElement.classList.add('message', isOutgoing ? 'outgoing' : 'incoming');

//   // Текст сообщения
//   const textElement = document.createElement('div');
//   textElement.classList.add('message-text');
//   textElement.textContent = message.text;

//   // Время сообщения
//   const timeElement = document.createElement('div');
//   timeElement.classList.add('message-time');
//   timeElement.textContent = new Date(message.datetime).toLocaleTimeString();

//   // Статус сообщения (для исходящих)
//   if (isOutgoing) {
//     const statusElement = document.createElement('div');
//     statusElement.classList.add('message-status');
//     statusElement.textContent = '✓';
//     messageElement.append(statusElement);
//   }

//   messageElement.append(textElement);
//   messageElement.append(timeElement);
//   messageArea.append(messageElement);

//   // Прокручиваем чат вниз
//   messageArea.scrollTop = messageArea.scrollHeight;
// }

export function setupMessageHandlers(
  socket: WebSocket, targetUser: IUser): void {
  const textArea = document.querySelector(
    '.text-area_input'
  ) as HTMLTextAreaElement;
  const sendButton = document.querySelector(
    '.button-message'
  ) as HTMLButtonElement; // Предполагаем, что есть кнопка отправки

  if (!textArea) {
    console.error('❌ Не найдено поле ввода сообщения');
    return;
  }

  // Обработчик нажатия Enter (без Shift)
  textArea.addEventListener('keydown', event => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      sendMessage(socket, targetUser);
    }
  });

  // Обработчик кнопки отправки (если она есть)
  if (sendButton) {
    sendButton.addEventListener('click', () => {
      sendMessage(socket, targetUser);
    });
  }
}
