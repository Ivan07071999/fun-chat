import {
  addMessageToArea,
  handleUserClick,
  removeMessage,
  saveMessage,
  updateMessageStatus,
  updateMessageText,
  sentMessagesMap,
  type IMessage,
  type IUser,
  getMessages,
  removeMessageFromDOM,
  renderUsersList,
  getAllUsers,
  searchUser,
} from '../../index';

export let currentUser: IUser | null = null;
export let targetUser: IUser | null = null;
export let socket: WebSocket | null = null;

export const activeDialogs = new Map<string, string>();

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
      case 'CHAT_ACTIVE': {
        console.log('💬 Чат активен у пользователя:', response.payload.user);
        // Если получатель открыл чат
        //  с отправителем, отправляем уведомления о прочтении
        if (
          response.payload.user === targetUser?.login &&
            response.payload.withUser === currentUser?.login
        ) {
          console.log(
            `📖 Получатель открыл
             чат с отправителем, отправляем уведомления о прочтении`
          );
          sendReadReceiptsForActiveDialog();
        }
        break;
      }
      case 'CHAT_INACTIVE': {
        console.log(
          '💬 Чат неактивен у пользователя:',
          response.payload.user
        );
        break;
      }
      case 'MSG_DELETE': {
        removeMessageFromDOM(response.payload.message.id);
        break;
      }
      case 'USER_LOGOUT': {
        console.log('Пользователь покинул чат');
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
        removeMessageFromDOM(response.payload.message.id);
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
        refreshUserList(socket, currentUser);
        break;
      }
      case 'USER_EXTERNAL_LOGOUT': {
        console.log(
          '👤 Пользователь вышел из системы:',
          response.payload.user
        );
        updateUserStatus(response.payload.user.login, false);
        refreshUserList(socket, currentUser);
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
    console.log('✅ Сообщение относится к текущему диалогу');

    // Определяем, исходящее ли сообщение
    const isOutgoing = message.from === currentUser.login;

    // Если это исходящее сообщение,
    //  проверяем, не является ли оно ответом на отправленное
    if (isOutgoing) {
      // Ищем сообщение в хранилище отправленных сообщений
      for (const [temporaryId, sentMessage] of sentMessagesMap) {
        // Проверяем по содержимому и времени (с допуском в 1 секунду)
        if (
          sentMessage.text === message.text &&
          Math.abs(sentMessage.datetime - message.datetime) <= 1000
        ) {
          console.log('🔄 Найдено отправленное сообщение, обновляем');

          // Удаляем из хранилища отправленных сообщений
          sentMessagesMap.delete(temporaryId);

          // Находим элемент по временному ID
          const element = document.querySelector(
            `[data-message-id="${temporaryId}"]`
          );
          if (element) {
            // Обновляем ID на серверный
            element.dataset.messageId = message.id;

            // Обновляем статус
            const statusElement = element.querySelector('.message-status');
            if (statusElement) {
              if (message.status.isReaded) {
                statusElement.textContent = '✓✓';
                statusElement.classList.remove('delivered');
                statusElement.classList.add('readed');
              } else if (message.status.isDelivered) {
                statusElement.textContent = '✓';
                statusElement.classList.remove('readed');
                statusElement.classList.add('delivered');
              }
            }

            console.log('✅ Сообщение обновлено');
            return;
          }
        }
      }
    }

    // Добавляем сообщение в область чата
    addMessageToArea(message, isOutgoing);

    // Показываем уведомление, если чат не активен
    if (!isChatActive()) {
      showNewMessageNotification(targetUser.login, message.text);
    }
  } else {
    console.log('⚠️ Сообщение не относится к текущему диалогу');
    showNewMessageNotification(message.from, message.text);
  }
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

export function debugMessageStatuses(): void {
  if (!currentUser || !targetUser) {
    console.log('⚠️ Текущий пользователь или собеседник не установлены');
    return;
  }

  console.log('🔍 Отладка статусов сообщений:');
  console.log('👤 Текущий пользователь:', currentUser.login);
  console.log('👤 Собеседник:', targetUser.login);

  const messages = getMessages(currentUser.login, targetUser.login);
  for (const message of messages) {
    console.log(`📨 Сообщение ${message.id}:`);
    console.log(`   Текст: ${message.text}`);
    console.log(`   От: ${message.from}, Кому: ${message.to}`);
    console.log(
      `Статус: доставлено=${
        message.status.isDelivered
      }, прочитано=${message.status.isReaded}`
    );

    const element = document.querySelector(`[data-message-id="${message.id}"]`);
    if (element) {
      const statusElement = element.querySelector('.message-status');
      if (statusElement) {
        console.log(`   Статус в DOM: ${statusElement.textContent}`);
      } else {
        console.log('   Статус в DOM: не найден');
      }
    } else {
      console.log('   Элемент в DOM: не найден');
    }
  }
}

export function sendReadReceiptsForActiveDialog(): void {
  if (!currentUser || !targetUser || !socket) {
    return;
  }

  console.log(
    '📖 Отправка уведомлений о прочтении всех непрочитанных сообщений'
  );

  // Получаем все сообщения в текущем диалоге
  const messages = getMessages(currentUser.login, targetUser.login);

  // Отправляем уведомления
  //  о прочтении для всех непрочитанных входящих сообщений

  for (const message of messages) {
    if (message.from === targetUser.login && !message.status.isReaded) {
      console.log(
        `📖 Отправка уведомления о прочтении сообщения: ${message.id}`
      );
      sendReadReceipt(message.id);
    }
  }
}

export function sendReadReceipt(messageId: string): void {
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
