import {
  addMessageToArea,
  removeMessage,
  updateMessageStatus,
  updateMessageText,
  type IMessage,
  type IUser,
} from '../../index';

export let currentUser: IUser | null = null;
export  let targetUser: IUser | null = null;
export  let socket: WebSocket | null = null;

// Функция для установки текущего пользователя
export function setCurrentUser(user: IUser): void {
  currentUser = user;
}

// Функция для установки целевого пользователя
export function setTargetUser(user: IUser): void {
  targetUser = user;
}

// Функция для установки WebSocket соединения
export function setWebSocket(ws: WebSocket): void {
  socket = ws;
}

// Обработчик входящих WebSocket сообщений
export function setupWebSocketMessageHandler(ws: WebSocket): void {
  ws.addEventListener('message', event => {
    try {
      const response = JSON.parse(event.data);

      switch (response.type) {
      case 'MSG_SENDED_FROM_SERVER': {
        // Входящее сообщение от другого пользователя
        handleIncomingMessage(response.payload.message);
        break;
      }

      case 'MSG_READED': {
        // Уведомление о прочтении сообщения
        updateMessageStatus(response.payload.message.id, 'readed');
        break;
      }

      case 'MSG_DELIVERED': {
        // Уведомление о доставке сообщения
        updateMessageStatus(response.payload.message.id, 'delivered');
        break;
      }

      case 'MSG_EDITED_FROM_SERVER': {
        // Отредактированное сообщение
        updateMessageText(
          response.payload.message.id,
          response.payload.message.text
        );
        break;
      }

      case 'MSG_DELETED_FROM_SERVER': {
        // Удаленное сообщение
        removeMessage(response.payload.message.id);
        break;
      }

      default: {
        console.log('📨 Получено сообщение типа:', response.type);
      }
      }
    } catch (error) {
      console.error('❌ Ошибка обработки сообщения:', error);
    }
  });
}

function handleIncomingMessage(message: IMessage): void {
  // Проверяем, относится ли сообщение к текущему диалогу
  if (!currentUser || !targetUser) return;

  const isRelatedToCurrentDialog =
    (message.from === targetUser.login && message.to === currentUser.login) ||
    (message.from === currentUser.login && message.to === targetUser.login);

  if (isRelatedToCurrentDialog) {
    // Добавляем сообщение в область чата
    addMessageToArea(message, message.from === currentUser.login);

    // Если это входящее сообщение, отправляем уведомление о прочтении
    if (message.from === targetUser.login && !message.status.isReaded) {
      sendReadReceipt(message.id);
    }

    // Показываем уведомление, если чат не активен
    if (!isChatActive()) {
      showNewMessageNotification(targetUser.login, message.text);
    }
  }
}

// Функция для отправки уведомления о прочтении
function sendReadReceipt(messageId: string): void {
  if (!socket) return;

  const request = {
    id: `msg_read_${Date.now()}`,
    type: 'MSG_READED',
    payload: {
      message: {
        id: messageId,
      },
    },
  };

  socket.send(JSON.stringify(request));
}

// Функция для проверки, активен ли чат
function isChatActive(): boolean {
  const chatContainer = document.querySelector('.chat-container');
  return chatContainer && !chatContainer.classList.contains('hidden');
}

// Функция для показа уведомления о новом сообщении
function showNewMessageNotification(sender: string, text: string): void {
  // Показываем браузерное уведомление
  if (Notification.permission === 'granted') {
    new Notification(`Новое сообщение от ${sender}`, {
      body: text,
      icon: '/path/to/icon.png',
    });
  }

  // Показываем уведомление в интерфейсе
  const notification = document.createElement('div');
  notification.className = 'new-message-notification';
  notification.innerHTML = `
    <strong>${sender}:</strong> ${text.slice(0, 50)}${text.length > 50 ? '...' : ''}
  `;

  document.body.append(notification);

  // Удаляем уведомление через 5 секунд
  setTimeout(() => {
    notification.remove();
  }, 5000);
}
