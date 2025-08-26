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
      case 'USER_EXTERNAL_LOGIN': {
        // Пользователь вошел в систему
        const { login, isLogined } = response.payload.user;
        updateUserStatus(login, isLogined);
        addNewUserToList(response.payload.user);
        break;
      }
      case 'USER_EXTERNAL_LOGOUT': {
        // Пользователь вышел из системы
        const { login, isLogined } = response.payload.user;
        updateUserStatus(login, isLogined);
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
  // Сохраняем сообщение в хранилище
  saveMessage(message);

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
  return chatContainer !== null && !chatContainer.classList.contains('hidden');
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
  notification.classList.add('new-message-notification');
  notification.innerHTML = `
    <strong>${sender}:</strong> ${text.slice(0, 50)}${text.length > 50 ? '...' : ''}
  `;

  document.body.append(notification);

  // Удаляем уведомление через 5 секунд
  setTimeout(() => {
    notification.remove();
  }, 5000);
}
