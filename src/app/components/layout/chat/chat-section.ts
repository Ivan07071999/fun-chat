import { createButtonElement, createSearchUserInput } from '../../../index';

export function createMainSection(): HTMLElement {
  const mainSection: HTMLElement = document.createElement('section');
  mainSection.classList.add('section-chat');

  return mainSection;
}

export function createUsersList(): HTMLElement {
  const usersWrapper: HTMLElement = document.createElement('aside');
  usersWrapper.classList.add('users-wrapper');

  return usersWrapper;
}

export function appendChatElements(): HTMLElement {
  const section: HTMLElement = createMainSection();
  const usersWrapper: HTMLElement = createUsersList();
  const chatArea: HTMLDivElement = createChatArea();
  const searchInput: HTMLInputElement = createSearchUserInput();
  const allUsers: HTMLDivElement = document.createElement('div');
  allUsers.id = 'users';

  section.append(usersWrapper, chatArea);
  usersWrapper.append(searchInput, allUsers);

  return section;
}

export function createCompanionInformation(
  name: string,
  status: string
): HTMLDivElement {
  const companionWrapper: HTMLDivElement = document.createElement('div');
  const companionName: HTMLHeadingElement = document.createElement('h1');
  const companionStatus: HTMLSpanElement = document.createElement('span');

  companionWrapper.classList.add('companion-wrapper');
  companionName.classList.add('companion-name');
  companionStatus.classList.add('companion-status');

  companionName.textContent = name;
  companionStatus.textContent = status;

  companionWrapper.append(companionName, companionStatus);

  return companionWrapper;
}

// export function createCompanionInformation(user: IUser): void {
//   const companionInfo = document.querySelector('#companion-info');
//   if (!companionInfo) {
//     console.error('❌ Контейнер для информации о собеседнике не найден');
//     return;
//   }

//   companionInfo.innerHTML = '';

//   // Индикатор статуса
//   const statusIndicator = document.createElement('span');
//   // const statusClass = user.isLogined ? 'status-online' : 'status-offline';
//   statusIndicator.classList.add('status-indicator');

//   // Имя пользователя
//   const userName = document.createElement('span');
//   userName.classList.add('companion-name');
//   userName.textContent = user.login;

//   // Статус текстом
//   const statusText = document.createElement('span');
//   statusText.classList.add('companion-status');
//   statusText.textContent = user.isLogined ? ' (онлайн)' : ' (офлайн)';

//   companionInfo.append(statusIndicator, userName, statusText);
// }

export function createMessageArea(): HTMLDivElement {
  const messageArea: HTMLDivElement = document.createElement('div');
  messageArea.classList.add('message-area');

  return messageArea;
}

// export function createMessagesArea(messages: IMessage[]): void {
//   const messagesArea = document.querySelector('#messages-area');
//   if (!messagesArea) {
//     console.error('❌ Контейнер для сообщений не найден');
//     return;
//   }

//   messagesArea.innerHTML = '';

//   messages.forEach(message => {
//     const messageElement = document.createElement('div');
//     messageElement.classList.add('message');

//     // Определяем тип сообщения (входящее/исходящее)
//     const isIncoming = message.from !== getCurrentUser()?.login;
//     messageElement.classList.add(isIncoming ? 'incoming' : 'outgoing');

//     // Текст сообщения
//     const messageText = document.createElement('div');
//     messageText.classList.add('message-text');
//     messageText.textContent = message.text;

//     // Время сообщения
//     const messageTime = document.createElement('div');
//     messageTime.classList.add('message-time');
//     messageTime.textContent =
// new Date(message.datetime).toLocaleTimeString();

//     messageElement.append(messageText, messageTime);
//     messagesArea.append(messageElement);
//   });

//   // Прокручиваем вниз
//   messagesArea.scrollTop = messagesArea.scrollHeight;
// }

export function createMessageInput(): HTMLDivElement {
  const messageInputWrapper: HTMLDivElement = document.createElement('div');
  const messageInput: HTMLTextAreaElement = document.createElement('textarea');
  const messageButton: HTMLButtonElement = createButtonElement(
    'button-message',
    'Send',
    'button',
    () => {}
  );

  messageInputWrapper.classList.add('message-input_wrapper');
  messageInput.classList.add('text-area_input');
  messageInputWrapper.append(messageInput, messageButton);

  return messageInputWrapper;
}

export function createChatArea(): HTMLDivElement {
  const chatArea: HTMLDivElement = document.createElement('div');
  const companion: HTMLDivElement = createCompanionInformation(
    '',
    ''
  );
  const messageArea: HTMLDivElement = createMessageArea();
  const messageInput: HTMLDivElement = createMessageInput();
  chatArea.classList.add('chat-wrapper');
  messageArea.textContent = 'Select a user to start a dialogue';

  chatArea.append(companion, messageArea, messageInput);

  return chatArea;
}
