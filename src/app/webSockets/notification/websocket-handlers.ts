import {
  addMessageToArea,

  updateMessageStatus,
  updateMessageText,
  type IMessage,
  type IUser,
  removeMessageFromDOM,
  renderUsersList,
  getAllUsers,
  resetInterface,
  clearList,
  createChatWindow,
  deleteMessage,
  isChatActive,
  renderMessageHistory,
  updateUserStatus,
  addNewUserToList,
  setupMessageHandlers,
  readMessageRequest,
  readAllUnreadMessages
} from '../../index';

export let currentUser: IUser | null = null;
export let targetUser: IUser | null = null;
export let socket: WebSocket | null = null;
export let beforeUnloadCleanup: (() => void) | null = null;
// Функция для установки текущего пользователя
export function setCurrentUser(user: IUser | null): void {
  currentUser = user;
}

// Функция для установки целевого пользователя
export function setTargetUser(user: IUser | null): void {
  targetUser = user;
}

// Функция для установки WebSocket соединения
export function setWebSocket(ws: WebSocket | null): void {
  // socket = ws;
  if (beforeUnloadCleanup) {
    beforeUnloadCleanup();
    beforeUnloadCleanup = null;
  }

  // Закрываем предыдущее соединение, если оно есть
  if (socket && socket.readyState === WebSocket.OPEN) {
    socket.close();
  }

  socket = ws;

  if (ws) {
    beforeUnloadCleanup = setupBeforeUnloadHandler(ws);
  }
}

function setupBeforeUnloadHandler(socket: WebSocket): () => void {
  const handler = () => {
    if (socket && socket.readyState === WebSocket.OPEN) {
      socket.close(1000, 'Page reload');
    }
  };

  window.addEventListener('beforeunload', handler);

  // Возвращаем функцию для удаления обработчика
  return () => {
    window.removeEventListener('beforeunload', handler);
  };
}

export function checkWebSocketConnection(): boolean {
  if (!socket) {
    console.error('❌ WebSocket соединение не установлено');
    return false;
  }
  if (socket.readyState !== WebSocket.OPEN) {
    console.error(
      '❌ WebSocket соединение не активно. Состояние:',
      socket.readyState
    );
    return false;
  }
  console.log('✅ WebSocket соединение активно');
  return true;
}

export function setupWebSocketMessageHandler(ws: WebSocket): void {
  console.log('🔧 Установка обработчика WebSocket сообщений');

  ws.addEventListener('message', async event => {
    try {
      const response = JSON.parse(event.data);
      console.log('📨 Получено сообщение от сервера:', response);

      switch (response.type) {
      case 'MSG_SEND': {
        console.log(
          '🔄 Обработка входящего сообщения (MSG_SEND):',
          response.payload.message
        );
        handleIncomingMessage(response.payload.message);
        break;
      }
      case 'MSG_FROM_USER': {
        console.log(`Получен список сообщений от сервера
          ${response.payload.messages}`);
        await readAllUnreadMessages(response.payload.messages);
        renderMessageHistory(response.payload.messages);
        setupMessageHandlers(socket!, targetUser!, currentUser!);
        break;
      }
      case 'MSG_READ': {
        console.log(
          '📖 Обработка уведомления о прочтении:',
          response.payload.message.id,
          response
        );
        updateMessageStatus(response.payload.message.id,
          response.type,
          response.payload.message.status.isReaded
        );
        break;
      }
      case 'MSG_DELIVER': {
        await readMessageRequest(response.payload.message.id);
        updateMessageStatus(response.payload.message.id,
          response.type,
          response.payload.message.status.isDelivered);
        break;
      }
      case 'MSG_DELETE': {
        console.log(response.payload.message.id, 'ID with delete');
        removeMessageFromDOM(response.payload.message.id);
        break;
      }
      case 'MSG_EDIT': {
        updateMessageText(
          response.payload.message.id,
          response.payload.message.text
        );
        break;
      }
      case 'USER_LOGOUT': {
        console.log('Пользователь покинул чат БЛЯЯЯ');
        updateUserStatus(currentUser!.login, false);
        resetInterface();
        break;
      }
      case 'USER_LOGIN': {
        clearList();
        createChatWindow(currentUser!.login);
        break;
      }
      case 'MSG_EDITED_FROM_SERVER': {
        updateMessageText(
          response.payload.message.id,
          response.payload.message.text
        );

        break;
      }
      case 'MSG_DELETED_FROM_SERVER': {
        deleteMessage(response.payload.message.id);
        break;
      }
      case 'USER_EXTERNAL_LOGIN': {
        updateUserStatus(response.payload.user.login, true);
        addNewUserToList(response.payload.user);
        refreshUserList(socket!, currentUser!);
        break;
      }
      case 'USER_EXTERNAL_LOGOUT': {
        console.log(
          '👤 Пользователь вышел из системы:',
          response.payload.user
        );
        updateUserStatus(response.payload.user.login, false);
        refreshUserList(socket!, currentUser!);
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
  console.log(' Обработка входящего сообщения:', message);
  console.log(' Текущий пользователь:', currentUser?.login);
  console.log(' Собеседник:', targetUser?.login);

  // Проверяем, относится ли сообщение к текущему диалогу
  if (!currentUser || !targetUser) {
    showNewMessaggheNotification(message.from, message.text);
    return;
  }

  // Определяем, относится ли сообщение к текущему диалогу
  const isRelatedToCurrentDialog =
    (message.from === targetUser.login && message.to === currentUser.login) ||
    (message.from === currentUser.login && message.to === targetUser.login);

  console.log(
    '🔄 Сообщение относится к текущему диалогу:',
    isRelatedToCurrentDialog
  );
  console.log('📨 От:', message.from, 'Кому:', message.to);
  console.log(
    '👤 Текущий пользователь:',
    currentUser.login,
    'Собеседник:',
    targetUser.login
  );

  if (isRelatedToCurrentDialog) {
    console.log(' Сообщение относится к текущему диалогу');

    const isOutgoing = message.from === currentUser.login;

    addMessageToArea(message, isOutgoing);

    if (!isChatActive(targetUser)) {
      showNewMessaggheNotification(targetUser.login, message.text);
    }
  } else {
    console.log('⚠️ Сообщение не относится к текущему диалогу');
    showNewMessaggheNotification(message.from, message.text);
  }
}

export function showNewMessaggheNotification(
  sender: string, text: string): void {
  console.log('🔔 Показ уведомления о новом сообщении от', sender);

  if (Notification.permission === 'granted') {
    new Notification(`Новое сообщение от ${sender}`, {
      body: text,
      icon: '/path/to/icon.png',
    });
  }

  const notification = document.createElement('div');
  notification.classList.add('new-message-notification');

  const senderStrong = document.createElement('strong');
  senderStrong.textContent = `${sender}: `;

  const messageText = document.createTextNode(
    `${text.slice(0, 50)}${text.length > 50 ? '...' : ''}`
  );

  notification.append(senderStrong, messageText);

  document.body.append(notification);

  setTimeout(() => {
    notification.remove();
  }, 3000);
}

export async function refreshUserList(
  socket: WebSocket,
  currentUser: IUser
): Promise<void> {
  try {
    const allUsers = await getAllUsers(socket);
    renderUsersList(allUsers, currentUser, socket);
  } catch (error) {
    console.error('❌ Ошибка при обновлении списка пользователей:', error);
  }
}
