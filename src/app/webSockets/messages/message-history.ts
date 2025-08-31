import {
  createMessageElement,
  currentUser,
  socket,
  type IMessage,
} from '../../index';

export function requestMessageHistory(userLogin: string): void {
  try {
    if (!socket || socket.readyState !== WebSocket.OPEN) {
      new Error('WebSocket соединение не установлено или не активно');
      return;
    }

    if (
      !userLogin ||
      typeof userLogin !== 'string' ||
      userLogin.trim() === ''
    ) {
      new Error('User-login is invalid');
      return;
    }

    const requestId =
     `msg_history_${Date.now()}_${Math.random().toString(36).slice(2, 11)}`;

    const request = {
      id: requestId,
      type: 'MSG_FROM_USER',
      payload: {
        user: {
          login: userLogin.trim(),
        },
      },
    };

    socket.send(JSON.stringify(request));
  } catch (error) {
    throw new Error (`Error sending request: ${error}`);
  }
}

export function renderMessageHistory(messagesArray: IMessage[]): void {
  const messages = messagesArray;
  const chatArea = document.querySelector<HTMLDivElement>('.message-area');
  if (chatArea) {
    chatArea.innerHTML = '';
    for (const message of messages) {
      const isOutgoing = currentUser?.login === message.from;
      const generatedMessage = createMessageElement(message, isOutgoing);
      chatArea.append(generatedMessage);
    }
    chatArea.scrollTop = chatArea.scrollHeight;
  }
}
