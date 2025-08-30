import {
  createDeleteButton,
  createMessageElement,
  currentUser,
  isChatActive,
  sendReadReceipt,
  targetUser,
  updateMessageID,
  updateMessageStatus,
  type IMessage,
  type IUser,
  type MessageResponse,
} from '../../index';

export const sentMessagesMap = new Map<string, IMessage>();

export async function sendMessage(
  socket: WebSocket,
  currentUser: IUser,
  targetUser: IUser
): Promise<void> {
  const textArea =
    document.querySelector<HTMLTextAreaElement>('.text-area_input');
  const messageArea = document.querySelector<HTMLDivElement>('.message-area');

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

    waitForMessageResponse(socket, requestId, temporaryId, targetUser);

    // Отправляем сообщение на сервер
    socket.send(JSON.stringify(request));

    // Очищаем поле ввода
    textArea.value = '';

    console.log(`✅ Сообщение отправлено ${targetUser.login}: ${text}`);
    console.log(targetUser, 'в сетиииии?');
    console.log(targetUser.login === targetUser?.login, 'хззззззз');

    waitForMessageResponse(socket, requestId, temporaryId, targetUser);
  } catch (error) {
    console.error('❌ Ошибка при отправке сообщения:', error);
    // alert(`Ошибка отправки: ${error.message}`);
    throw new Error(`Error sending message: ${error}`);
  }
}

export function addMessageToArea(message: IMessage, isOutgoing: boolean): void {
  console.log('📨 Добавление сообщения в область чата:', message);
  console.log('🔄 isOutgoing:', isOutgoing);

  const messageArea = document.querySelector<HTMLDivElement>('.message-area');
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
    const messageElement = createMessageElement(message, isOutgoing);

    // Статус сообщения (для исходящих)
    if (isOutgoing) {
      const statusElement = document.createElement('div');
      const id = messageElement.currentMessage.dataset.messageId?.toString();
      statusElement.classList.add('message-status');
      messageElement.userName.textContent = `${currentUser?.login}`;
      console.log(id, 'gthtlfdftvjt yjdjt id');
      const deleteButton = createDeleteButton(id);

      messageElement.currentMessage.append(statusElement, deleteButton);
    } else {
      messageElement.userName.textContent = `${targetUser?.login}`;
    }
    messageArea.append(messageElement.currentMessage);

    messageArea.scrollTop = messageArea.scrollHeight;

    requestAnimationFrame(() => {
      messageElement.currentMessage.style.transition = 'all 0.3s ease';
      messageElement.currentMessage.style.opacity = '1';
      messageElement.currentMessage.style.transform = 'translateY(0)';
    });

    console.log('✅ Сообщение добавлено в область чата');
  });
}

export function setupMessageHandlers(
  socket: WebSocket,
  targetUser: IUser,
  currentUser: IUser
): void {
  const textArea =
    document.querySelector<HTMLTextAreaElement>('.text-area_input');
  const sendButton =
    document.querySelector<HTMLButtonElement>('.button-message');

  if (!textArea && sendButton) {
    console.error('❌ Не найдено поле ввода сообщения');
    return;
  }

  // Используем debounce для оптимизации обработки ввода
  const debouncedSend = debounce(() => {
    sendMessage(socket, currentUser, targetUser);
  }, 100);

  // Обработчик нажатия Enter (без Shift)
  textArea?.addEventListener('keydown', event => {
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

function debounce<T extends (...arguments_: unknown[]) => unknown>(
  function_: T,
  wait: number
): (...arguments_: Parameters<T>) => void {
  let timeout: ReturnType<typeof setTimeout> | undefined;

  return function executedFunction(...arguments_: Parameters<T>): void {
    const later = () => {
      if (timeout !== undefined) {
        clearTimeout(timeout);
      }
      function_(...arguments_);
    };
    if (timeout !== undefined) {
      clearTimeout(timeout);
    }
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
      const response: MessageResponse = JSON.parse(event.data);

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
          const messageElement = document.querySelector<HTMLElement>(
            `[data-message-id="${temporaryId}"]`
          );
          if (messageElement) {
            messageElement.dataset.messageId = response.payload.message.id;
            console.log(
              `✅ ID сообщения в DOM обновлен на: ${response.payload.message.id}`
            );
          }

          // Обновляем ID в хранилище отправленных сообщений
          updateMessageID(temporaryId, response);
          // const sentMessage = sentMessagesMap.get(temporaryId);
          // if (sentMessage) {
          //   sentMessage.id = response.payload.message.id;
          //   sentMessagesMap.delete(temporaryId);
          //   sentMessagesMap.set(response.payload.message.id, sentMessage);
          //   console.log(
          //     `✅ ID сообщения в хранилище обновлен на: ${
          //       response.payload.message.id
          //     }`
          //   );
          // }

          // Если получатель онлайн и в активном диалоге,
          //  отправляем уведомление о прочтении
          if (targetUser.isLogined && isChatActive(targetUser)) {
            console.log(
              `'👤 Получатель онлайн и в активном диалоге,
               отправляем уведомление о прочтении'`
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
      throw new Error(`Error processing server response: ${error}`);
    }
  };

  socket.addEventListener('message', messageHandler);
}
