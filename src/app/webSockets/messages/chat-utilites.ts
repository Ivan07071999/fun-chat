// import type { IMessage, IUser } from '../../index';

// export function createMessageElement(
//   message: IMessage,
//   isOwn: boolean
// ): HTMLDivElement {
//   const messageElement = document.createElement('div');
//   messageElement.classList.add(
//     'message',
//     isOwn ? 'message-own' : 'message-other'
//   );

//   const messageContent = document.createElement('div');
//   messageContent.classList.add('message-content');

//   const messageText = document.createElement('p');
//   messageText.classList.add('message-text');
//   messageText.textContent = message.text;

//   const messageTime = document.createElement('span');
//   messageTime.classList.add('message-time');
//   messageTime.textContent = new Date(message.datetime).toLocaleTimeString();

//   messageContent.append(messageText, messageTime);
//   messageElement.append(messageContent);

//   return messageElement;
// }

// export function displayMessages(
//   messages: IMessage[],
//   currentUserLogin: string
// ): void {
//   const messageArea = document.querySelector('.message-area');
//   if (!messageArea) {
//     console.error('❌ Область для сообщений не найдена');
//     return;
//   }

//   messageArea.innerHTML = '';

//   for (const message of messages) {
//     const isOwn = message.from === currentUserLogin;
//     const messageElement = createMessageElement(message, isOwn);
//     messageArea.append(messageElement);
//   }

//   // Прокручиваем вниз
//   messageArea.scrollTop = messageArea.scrollHeight;
// }

// export function updateCompanionInfo(companion: IUser): void {
//   const companionInfo = document.querySelector('.companion-info');
//   if (!companionInfo) {
//     console.error('❌ Информация о собеседнике не найдена');
//     return;
//   }

//   companionInfo.innerHTML = `
//     <div class="companion-name">${companion.login}</div>
//     <div class="companion-status ${
//   companion.isLogined ? 'status-online' : 'status-offline'}">
//       ${companion.isLogined ? 'Онлайн' : 'Офлайн'}
//     </div>
//   `;
// }

// export function createMessageInput(
//   onSend: (text: string) => void
// ): HTMLDivElement {
//   const inputWrapper = document.createElement('div');
//   inputWrapper.classList.add('message-input-wrapper');

//   const textarea = document.createElement('textarea');
//   textarea.classList.add('message-input');
//   textarea.placeholder = 'Введите сообщение...';

//   const sendButton = document.createElement('button');
//   sendButton.classList.add('send-button');
//   sendButton.textContent = 'Отправить';

//   const handleSend = () => {
//     const text = textarea.value.trim();
//     if (text) {
//       onSend(text);
//       textarea.value = '';
//     }
//   };

//   sendButton.addEventListener('click', handleSend);
//   textarea.addEventListener('keydown', event => {
//     if (event.key === 'Enter' && !event.shiftKey) {
//       event.preventDefault();
//       handleSend();
//     }
//   });

//   inputWrapper.append(textarea, sendButton);
//   return inputWrapper;
// }

// export function setupMessageInput(onSend: (text: string) => void): void {
//   const existingInput = document.querySelector('.message-input-wrapper');
//   if (existingInput) {
//     existingInput.remove();
//   }

//   const chatArea = document.querySelector('.chat-wrapper');
//   if (!chatArea) {
//     console.error('❌ Область чата не найдена');
//     return;
//   }

//   const messageInput = createMessageInput(onSend);
//   chatArea.append(messageInput);
// }
