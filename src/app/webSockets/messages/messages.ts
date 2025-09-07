import {
  createMessageElement,
  eventEditMessageButton,
  type IMessage,
  type IUser,
} from '../../index';

export const sentMessagesMap = new Map<string, IMessage>();

export async function sendMessage(
  socket: WebSocket,
  targetUser: IUser
): Promise<void> {
  const textArea =
    document.querySelector<HTMLTextAreaElement>('.text-area_input');
  const messageArea = document.querySelector<HTMLDivElement>('.message-area');
  if (!textArea || !messageArea) {
    return;
  }
  const text = textArea.value.trim();
  if (!text) {
    return;
  }
  try {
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

    socket.send(JSON.stringify(request));

    textArea.value = '';
  } catch (error) {
    throw new Error(`Error sending message: ${error}`);
  }
}

export function addMessageToArea(message: IMessage, isOutgoing: boolean): void {
  const messageArea = document.querySelector<HTMLDivElement>('.message-area');
  if (!messageArea) {
    return;
  }

  const existingMessage = messageArea.querySelector(
    `[data-message-id="${message.id}"]`
  );
  if (existingMessage) {
    return;
  }

  requestAnimationFrame(() => {
    const messageElement = createMessageElement(message, isOutgoing);

    messageArea.append(messageElement);

    messageArea.scrollTop = messageArea.scrollHeight;

    requestAnimationFrame(() => {
      messageElement.style.transition = 'all 0.3s ease';
      messageElement.style.opacity = '1';
      messageElement.style.transform = 'translateY(0)';
    });
  });
}

export function setupMessageHandlers(
  socket: WebSocket,
  targetUser: IUser,
): void {
  const textArea =
    document.querySelector<HTMLTextAreaElement>('.text-area_input');
  const sendButton =
    document.querySelector<HTMLButtonElement>('.button-message');
  const editButton =
    document.querySelector<HTMLButtonElement>('.button-edit_send');

  if (!textArea && sendButton && editButton) {
    return;
  }

  const debouncedSend = debounce(() => {
    if (editButton?.style.display === 'none') {
      sendMessage(socket, targetUser);
    } else {
      eventEditMessageButton();
    }
  }, 100);

  textArea?.addEventListener('keydown', event => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      debouncedSend();
    }
  });
}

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
