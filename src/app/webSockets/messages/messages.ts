import {
  currentUser,
  deleteMessage,
  sendReadReceipt,
  socket,
  targetUser,
  updateMessageStatus,
  type IMessage,
  type IUser,
} from '../../index';

export const sentMessagesMap = new Map<string, IMessage>();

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
    // Генерируем уникальный временный ID
    const temporaryId = `temp_${
      Date.now()}_${Math.random().toString(36).slice(2, 11)}`;

    // Формируем запрос на отправку сообщения
    const requestId = `msg_send_${Date.now()}`;
    const request = {
      id: requestId,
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
      id: temporaryId, // Используем временный ID
      from: currentUser.login,
      to: targetUser.login,
      text: text,
      datetime: Date.now(),
      status: {
        isDelivered: true, // Сразу считаем доставленным
        isReaded: false,
        isEdited: false,
      },
    };

    console.log('📤 Отправка сообщения:', request);

    // Сохраняем сообщение в хранилище отправленных сообщений
    sentMessagesMap.set(temporaryId, messageObject);

    // Добавляем сообщение в область чата (оптимистичное обновление)
    addMessageToArea(messageObject, true);
    // const serverMessage =
    //   await waitForMessageResponse(socket, requestId, temporaryId);
    waitForMessageResponse(socket, requestId, temporaryId, targetUser);

    // Отправляем сообщение на сервер
    socket.send(JSON.stringify(request));

    // Очищаем поле ввода
    textArea.value = '';

    console.log(`✅ Сообщение отправлено ${targetUser.login}: ${text}`);
    console.log(targetUser, 'в сетиииии?');
    console.log(targetUser.login === targetUser?.login, 'хззззззз');

    // Если получатель онлайн и
    //  в активном диалоге с отправителем, отправляем уведомление о прочтении
    // if (targetUser.isLogined /* && targetUser.login === targetUser?.login*/) {
    //   console.log('👤 Получатель онлайн, отправляем уведомление о прочтении');
    //   // Используем setTimeout, чтобы не блокировать UI
    //   setTimeout(() => {
    //     console.log(messageObject.id);
    //     // updateMessageStatus(messageObject.id, 'readed');
    //     sendReadReceipt(temporaryId);
    //   }, 0);
    // }
    waitForMessageResponse(socket, requestId, temporaryId, targetUser);
  } catch (error) {
    console.error('❌ Ошибка при отправке сообщения:', error);
    alert(`Ошибка отправки: ${error.message}`);
  }
}

export function addMessageToArea(message: IMessage, isOutgoing: boolean): void {
  console.log('📨 Добавление сообщения в область чата:', message);
  console.log('🔄 isOutgoing:', isOutgoing);

  const messageArea = document.querySelector('.message-area') as HTMLDivElement;
  if (!messageArea) {
    console.error('❌ Область для сообщений не найдена');
    return;
  }

  // Проверяем, нет ли уже сообщения с таким id в DOM
  const existingMessage = messageArea.querySelector(
    `[data-message-id="${message.id}"]`
  );
  if (existingMessage) {
    console.log('⚠️ Сообщение с таким id уже есть в DOM, пропускаем');
    return;
  }

  // Используем requestAnimationFrame для оптимизации рендеринга
  requestAnimationFrame(() => {
    const messageElement = document.createElement('div');
    messageElement.classList.add(
      'message',
      isOutgoing ? 'outgoing' : 'incoming'
    );
    messageElement.dataset.messageId = message.id;

    // Текст сообщения
    const textElement = document.createElement('div');
    textElement.classList.add('message-text');
    textElement.textContent = message.text;

    // Время сообщения
    const timeAndName = document.createElement('div');
    const nameElement = document.createElement('div');
    const timeElement = document.createElement('div');
    timeElement.classList.add('message-time');
    nameElement.classList.add('message-name');
    timeAndName.classList.add('tine-name-wrapper');
    timeElement.textContent = new Date(message.datetime).toLocaleTimeString();
    timeAndName.append(nameElement, timeElement);

    messageElement.append(timeAndName, textElement);

    // Статус сообщения (для исходящих)
    if (isOutgoing) {
      const statusElement = document.createElement('div');
      statusElement.classList.add('message-status');
      nameElement.textContent = `${currentUser?.login}`;

      if (message.status.isReaded) {
        statusElement.textContent = '✓✓';
        statusElement.classList.add('readed');
      } else if (message.status.isDelivered) {
        statusElement.textContent = '✓';
        statusElement.classList.add('delivered');
      }

      messageElement.append(statusElement);
    } else {
      nameElement.textContent = `${targetUser?.login}`;
    }

    // Кнопка удаления (для своих сообщений)
    if (isOutgoing) {
      const deleteButton = document.createElement('button');
      deleteButton.classList.add('delete-button');
      deleteButton.textContent = '✕';
      deleteButton.addEventListener('click', () => {
        const id = messageElement.dataset.messageId?.toString();
        console.log(id, 'IDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDD');
        deleteMessage(id);
      });
      messageElement.append(deleteButton);
    }

    messageArea.append(messageElement);

    // Прокручиваем чат вниз
    messageArea.scrollTop = messageArea.scrollHeight;

    // Анимация появления
    messageElement.style.opacity = '0';
    messageElement.style.transform = 'translateY(10px)';

    requestAnimationFrame(() => {
      messageElement.style.transition = 'all 0.3s ease';
      messageElement.style.opacity = '1';
      messageElement.style.transform = 'translateY(0)';
    });

    console.log('✅ Сообщение добавлено в область чата');
  });
  console.log(sentMessagesMap);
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

  // Используем debounce для оптимизации обработки ввода
  const debouncedSend = debounce(() => {
    sendMessage(socket, currentUser, targetUser);
  }, 100);

  // Обработчик нажатия Enter (без Shift)
  textArea.addEventListener('keydown', event => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      debouncedSend();
    }
  });

  // Обработчик кнопки отправки
  if (sendButton) {
    sendButton.addEventListener('click', () => {
      sendMessage(socket, currentUser, targetUser);
    });
  }
}

// Функция debounce для оптимизации
function debounce(function_: Function, wait: number): Function {
  let timeout: NodeJS.Timeout;
  return function executedFunction(...arguments_: any[]) {
    const later = () => {
      clearTimeout(timeout);
      function_(...arguments_);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

function waitForMessageResponse(
  socket: WebSocket,
  requestId: string,
  temporaryId: string,
  targetUser: IUser
): void {
  const timeout = setTimeout(() => {
    console.warn(
      `⚠️ Тайм-аут ожидания ответа для сообщения с временным ID: ${temporaryId}`
    );
    sentMessagesMap.delete(temporaryId);
  }, 10_000); // 10 секунд тайм-аут

  const messageHandler = (event: MessageEvent) => {
    try {
      const response = JSON.parse(event.data);

      // Проверяем, является ли это ответом на наш запрос
      if (response.id === requestId) {
        clearTimeout(timeout);
        socket.removeEventListener('message', messageHandler);

        if (response.type === 'MSG_SEND' && response.payload.message) {
          console.log(
            `✅ Получен ответ для сообщения с временным ID: ${temporaryId}`
          );
          console.log(
            `🔄 Обновляем ID на реальный: ${response.payload.message.id}`
          );

          // Обновляем ID в DOM
          const messageElement = document.querySelector(
            `[data-message-id="${temporaryId}"]`
          );
          if (messageElement) {
            messageElement.dataset.messageId = response.payload.message.id;
            console.log(
              `✅ ID сообщения в DOM обновлен на: ${response.payload.message.id}`
            );
          }

          // Обновляем ID в хранилище отправленных сообщений
          const sentMessage = sentMessagesMap.get(temporaryId);
          if (sentMessage) {
            sentMessage.id = response.payload.message.id;
            sentMessagesMap.delete(temporaryId);
            sentMessagesMap.set(response.payload.message.id, sentMessage);
            console.log(
              `✅ ID сообщения в хранилище обновлен на: ${
                response.payload.message.id
              }`
            );
          }

          // Если получатель онлайн и в активном диалоге,
          //  отправляем уведомление о прочтении
          if (targetUser.isLogined && isChatActive()) {
            console.log(
              '👤 Получатель онлайн и в активном диалоге, отправляем уведомление о прочтении'
            );

            // Обновляем статус сообщения на прочитанный
            updateMessageStatus(response.payload.message.id, 'readed');

            // Отправляем уведомление о прочтении с реальным ID
            sendReadReceipt(response.payload.message.id);
          }
        }
      }
    } catch (error) {
      console.error('❌ Ошибка обработки ответа сервера:', error);
    }
  };

  socket.addEventListener('message', messageHandler);
}

export function isChatActive(): boolean {
  // Если получатель онлайн и
  //  в активном диалоге с отправителем, отправляем уведомление о прочтении
  
  if (targetUser.isLogined  && targetUser.login === targetUser?.login) {
    console.log('👤 Получатель онлайн, функция вернула true отправляем уведомление о прочтении');
    
    // // Используем setTimeout, чтобы не блокировать UI
    // setTimeout(() => {
    //   console.log(messageObject.id);
    //   // updateMessageStatus(messageObject.id, 'readed');
    //   sendReadReceipt(temporaryId);
    // }, 0);
    return true;
  }
  return false;
}
