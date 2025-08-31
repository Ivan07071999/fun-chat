import {
  createMessageElement,
  type IMessage,
  type IUser,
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

    console.log('📤 Отправка сообщения:', request);

    // Отправляем сообщение на сервер
    socket.send(JSON.stringify(request));

    // Очищаем поле ввода
    textArea.value = '';
    console.log(`✅ Сообщение отправлено ${targetUser.login}: ${text}`);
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

    messageArea.append(messageElement);

    messageArea.scrollTop = messageArea.scrollHeight;

    requestAnimationFrame(() => {
      messageElement.style.transition = 'all 0.3s ease';
      messageElement.style.opacity = '1';
      messageElement.style.transform = 'translateY(0)';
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
      console.log('COO<OTYBT JNGHFDKTYJ!!');
      event.preventDefault();
      debouncedSend();
    }
  });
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
