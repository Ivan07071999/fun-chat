import {
  addMessageToArea,
  handleUserClick,
  removeMessage,
  saveMessage,
  updateMessageStatus,
  updateMessageText,
  type IMessage,
  type IUser,
} from '../../index';

export let currentUser: IUser | null = null;
export let targetUser: IUser | null = null;
export let socket: WebSocket | null = null;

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

// Функция для обновления статуса пользователя в списке
export function updateUserStatus(userLogin: string, isLogined: boolean): void {
  const userItems = document.querySelectorAll('.user-item');

  for (const item of userItems) {
    const userNameElement = item.querySelector('.user-name');
    if (userNameElement && userNameElement.textContent === userLogin) {
      const statusIndicator = item.querySelector('.status-indicator');
      if (statusIndicator) {
        // Удаляем старые классы статуса
        statusIndicator.classList.remove('status-online', 'status-offline');
        // Добавляем новый класс
        const statusClass = isLogined ? 'status-online' : 'status-offline';
        statusIndicator.classList.add(statusClass);
      }
    }
  }
}

// Функция для добавления нового пользователя в список
export function addNewUserToList(user: IUser): void {
  const userListContainer = document.querySelector('#users');
  if (!userListContainer) return;

  const list = userListContainer.querySelector('.users-list');
  if (!list) return;

  // Проверяем, есть ли уже такой пользователь в списке
  const existingUser = [...list.querySelectorAll('.user-name')].find(
    element => element.textContent === user.login
  );

  if (!existingUser) {
    const listItem = createUserItem(user, currentUser, socket);
    list.append(listItem);
  }
}

// Функция для создания элемента пользователя
function createUserItem(
  user: IUser,
  currentUser: IUser | null,
  socket: WebSocket | null
): HTMLLIElement {
  const listItem = document.createElement('li');
  listItem.classList.add('user-item');

  const statusIndicator = document.createElement('span');
  const statusClass = user.isLogined ? 'status-online' : 'status-offline';
  statusIndicator.classList.add('status-indicator', statusClass);

  const userName = document.createElement('span');
  userName.classList.add('user-name');
  userName.textContent = user.login;

  listItem.addEventListener('click', () => {
    if (currentUser && socket) {
      handleUserClick(currentUser, user, socket);
    }
  });

  listItem.append(statusIndicator, userName);
  return listItem;
}

export function setupWebSocketMessageHandler(ws: WebSocket): void {
  console.log('🔧 Установка обработчика WebSocket сообщений');

  ws.addEventListener('message', event => {
    try {
      const response = JSON.parse(event.data);
      console.log('📨 Получено сообщение от сервера:', response);

      switch (response.type) {
      case 'MSG_SENDED_FROM_SERVER': {
        console.log(
          '🔄 Обработка входящего сообщения (SENDED_FROM_SERVER):',
          response.payload.message
        );
        handleIncomingMessage(response.payload.message);
        break;
      }
      case 'MSG_SEND': {
        console.log(
          '🔄 Обработка входящего сообщения (MSG_SEND):',
          response.payload.message
        );
        handleIncomingMessage(response.payload.message);
        break;
      }
      case 'MSG_READED': {
        console.log(
          '📖 Обработка уведомления о прочтении:',
          response.payload.message.id
        );
        updateMessageStatus(response.payload.message.id, 'readed');
        break;
      }
      case 'MSG_DELIVERED': {
        console.log(
          '📬 Обработка уведомления о доставке:',
          response.payload.message.id
        );
        updateMessageStatus(response.payload.message.id, 'delivered');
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
          '🗑️ Обработка удаленного сообщения:',
          response.payload.message.id
        );
        removeMessage(response.payload.message.id);
        break;
      }
      case 'USER_EXTERNAL_LOGIN': {
        console.log(
          '👤 Пользователь вошел в систему:',
          response.payload.user
        );
        updateUserStatus(response.payload.user.login, true);
        addNewUserToList(response.payload.user);
        break;
      }
      case 'USER_EXTERNAL_LOGOUT': {
        console.log(
          '👤 Пользователь вышел из системы:',
          response.payload.user
        );
        updateUserStatus(response.payload.user.login, false);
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
    // Показываем уведомление о новом сообщении
    showNewMessageNotification(message.from, message.text);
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
    console.log('✅ Добавляем сообщение в чат');

    // Определяем, исходящее ли сообщение
    const isOutgoing = message.from === currentUser.login;

    // Добавляем сообщение в область чата
    addMessageToArea(message, isOutgoing);

    // Если это входящее сообщение, отправляем уведомление о прочтении
    if (message.from === targetUser.login && !message.status.isReaded) {
      sendReadReceipt(message.id);
    }

    // Показываем уведомление, если чат не активен
    if (!isChatActive()) {
      showNewMessageNotification(targetUser.login, message.text);
    }
  } else {
    console.log('⚠️ Сообщение не относится к текущему диалогу');
    // Показываем уведомление о новом сообщении
    showNewMessageNotification(message.from, message.text);
  }
}

// Функция для отправки уведомления о прочтении
function sendReadReceipt(messageId: string): void {
  if (!socket) {
    console.error('❌ WebSocket соединение не установлено');
    return;
  }

  const request = {
    id: `msg_read_${Date.now()}`,
    type: 'MSG_READED',
    payload: {
      message: {
        id: messageId,
      },
    },
  };

  console.log('📖 Отправка уведомления о прочтении:', request);
  socket.send(JSON.stringify(request));
}

// Функция для показа уведомления о новом сообщении
function showNewMessageNotification(sender: string, text: string): void {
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

export function testConnection(): void {
  console.log('🔍 Тестирование WebSocket соединения...');
  console.log(' - Состояние соединения:', socket?.readyState);
  console.log(' - Текущий пользователь:', currentUser?.login);
  console.log(' - Собеседник:', targetUser?.login);

  if (socket && socket.readyState === WebSocket.OPEN) {
    console.log('✅ Соединение активно');

    // Отправляем тестовое сообщение
    const testMessage = {
      id: `test_${Date.now()}`,
      type: 'TEST',
      payload: { text: 'Тестовое сообщение' },
    };

    try {
      socket.send(JSON.stringify(testMessage));
      console.log('✅ Тестовое сообщение отправлено');
    } catch (error) {
      console.error('❌ Ошибка отправки тестового сообщения:', error);
    }
  } else {
    console.error('❌ Соединение не активно');
  }
}

// Функция для проверки, активен ли чат
export function isChatActive(): boolean {
  const chatContainer = document.querySelector('.chat-container');
  const isActive =
    chatContainer !== null && !chatContainer.classList.contains('hidden');
  console.log('🔄 Статус чата:', isActive ? 'активен' : 'неактивен');
  return isActive;
}

export function debugCurrentState(): void {
  console.log('🔍 Отладка текущего состояния:');
  console.log(' - Текущий пользователь:', currentUser);
  console.log(' - Собеседник:', targetUser);
  console.log(' - WebSocket соединение:', socket?.readyState);
  console.log(' - Сообщения в хранилище:', messageStore);
}
