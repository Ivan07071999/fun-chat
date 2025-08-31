import {
  addMessageToArea,
  saveMessage,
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
} from '../../index';
import { readAllUnreadMessages, readMessageRequest } from '../messages/chat-utilites';

export let currentUser: IUser | null = null;
export let targetUser: IUser | null = null;
export let socket: WebSocket | null = null;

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
  socket = ws;
}

export function setupWebSocketMessageHandler(ws: WebSocket): void {
  console.log('🔧 Установка обработчика WebSocket сообщений');

  ws.addEventListener('message', event => {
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
        renderMessageHistory(response.payload.messages);
        setupMessageHandlers(socket!, targetUser!, currentUser!);
        readAllUnreadMessages();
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
        // updateMessageStatus(response.payload.message.id, 'readed');
        break;
      }
      case 'MSG_DELIVER': {
        console.log(
          '📬 Обработка уведомления о доставке77777777:',
          response.payload.message.id
        );
        updateMessageStatus(response.payload.message.id,
          response.type,
          response.payload.message.status.isDelivered);
        readMessageRequest(response.payload.message.id);
        break;
      }
      case 'MSG_DELETE': {
        console.log(response.payload.message.id, 'ID with delete');
        removeMessageFromDOM(response.payload.message.id);
        break;
      }
      case 'MSG_EDIT': {
        console.log(`'📬 Получено уведомление от сервера
          о редактировании сообщения'`);
        updateMessageText(
          response.payload.message.id,
          response.payload.message.text
        );
        break;
      }
      case 'USER_LOGOUT': {
        console.log('Пользователь покинул чат БЛЯЯЯ');
        // refreshUserList(socket, currentUser);
        updateUserStatus(currentUser!.login, false);
        // updateChatElement(targetUser!);
        resetInterface();
        break;
      }
      case 'USER_LOGIN': {
        console.log('Пользователь вошел чат УРАААА');
        clearList();
        createChatWindow(currentUser!.login);
        break;
      }
      case 'MSG_EDITED_FROM_SERVER': {
        console.log(
          '✏️ Обработка отредактированного сообщения:',
          response.payload.message
        );
        updateMessageText(
          response.payload.message.id,
          response.payload.message.text
        );

        break;
      }
      case 'MSG_DELETED_FROM_SERVER': {
        console.log(
          '🗑️ Обработка удаленного сообщения c сервера:',
          response.payload.message.id
        );
        deleteMessage(response.payload.message.id);
        break;
      }
      case 'USER_EXTERNAL_LOGIN': {
        console.log(
          '👤 Пользователь вошел в систему:',
          response.payload.user
        );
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
  console.log('📨 Обработка входящего сообщения:', message);
  console.log('👤 Текущий пользователь:', currentUser?.login);
  console.log('👤 Собеседник:', targetUser?.login);

  // Сохраняем сообщение в хранилище
  saveMessage(message);

  // Проверяем, относится ли сообщение к текущему диалогу
  if (!currentUser || !targetUser) {
    console.log('⚠️ Текущий пользователь или собеседник не установлены');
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
    console.log('✅ Сообщение относится к текущему диалогу');

    // Определяем, исходящее ли сообщение
    const isOutgoing = message.from === currentUser.login;

    // Добавляем сообщение в область чата
    addMessageToArea(message, isOutgoing);

    // Показываем уведомление, если чат не активен
    if (!isChatActive(targetUser)) {
      showNewMessaggheNotification(targetUser.login, message.text);
    }
  } else {
    console.log('⚠️ Сообщение не относится к текущему диалогу');
    showNewMessaggheNotification(message.from, message.text);
  }
}

// Функция для показа уведомления о новом сообщении
export function showNewMessaggheNotification(
  sender: string, text: string): void {
  console.log('🔔 Показ уведомления о новом сообщении от', sender);

  // Показываем браузерное уведомление
  if (Notification.permission === 'granted') {
    new Notification(`Новое сообщение от ${sender}`, {
      body: text,
      icon: '/path/to/icon.png',
    });
  }

  // Показываем уведомление в интерфейсе
  const notification = document.createElement('div');
  notification.classList.add('new-message-notification');

  const senderStrong = document.createElement('strong');
  senderStrong.textContent = `${sender}: `;

  const messageText = document.createTextNode(
    `${text.slice(0, 50)}${text.length > 50 ? '...' : ''}`
  );

  // Собираем всё вместе
  notification.append(senderStrong, messageText);

  document.body.append(notification);

  // Удаляем уведомление через 5 секунд
  setTimeout(() => {
    notification.remove();
  }, 3000);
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

export async function refreshUserList(
  socket: WebSocket,
  currentUser: IUser
): Promise<void> {
  try {
    console.log('🔄 Обновление списка пользователей...');
    const allUsers = await getAllUsers(socket);
    renderUsersList(allUsers, currentUser, socket);
    console.log('✅ Список пользователей обновлен');
  } catch (error) {
    console.error('❌ Ошибка при обновлении списка пользователей:', error);
  }
}
