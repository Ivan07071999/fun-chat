import { socket } from '../../index';

export async function editMessageRequest(
  messageId: string,
  editedText: string
): Promise<void> {
  try {
    if (!socket) {
      throw new Error('WebSocket соединение не установлено');
    }

    if (socket.readyState !== WebSocket.OPEN) {
      throw new Error('WebSocket соединение не активно');
    }

    if (
      !messageId ||
      typeof messageId !== 'string' ||
      messageId.trim() === ''
    ) {
      throw new Error('Невалидный ID сообщения');
    }

    if (
      !editedText ||
      typeof editedText !== 'string' ||
      editedText.trim() === ''
    ) {
      throw new Error('Текст сообщения не может быть пустым');
    }

    const requestId =
     `msg_edit_${Date.now()}_${Math.random().toString(36).slice(2, 11)}`;

    const request = {
      id: requestId,
      type: 'MSG_EDIT',
      payload: {
        message: {
          id: messageId.trim(),
          text: editedText.trim(),
        },
      },
    };

    socket.send(JSON.stringify(request));
  } catch (error) {
    throw new Error(`Error requesting message changes: ${error}`);
  }
}

export function getEditedMessageParameters(
  messageId: string,
  text: string
): void  {
  const textArea =
    document.querySelector<HTMLTextAreaElement>('.text-area_input');
  const sendButton =
    document.querySelector<HTMLButtonElement>('.button-message');
  const currentID = messageId;
  const editButton =
    document.querySelector<HTMLButtonElement>('.button-edit_send');
  if (textArea && sendButton && editButton) {
    sendButton.style.display = 'none';
    editButton.style.display = 'block';
    textArea.value = text;
  };

  sessionStorage.setItem('editID', currentID);
}

export async function eventEditMessageButton(): Promise<void> {
  const textArea =
    document.querySelector<HTMLTextAreaElement>('.text-area_input');

  let updateText: string = '';

  if (textArea) {
    updateText = textArea.value;
    textArea.value = '';
  }

  const storedId = sessionStorage.getItem('editID');

  if (storedId === null) {
    return;
  } else {
    await editMessageRequest(storedId, updateText);
  }
}

export function updateMessageText(messageId: string, text: string): void {
  const editButton =
    document.querySelector<HTMLButtonElement>('.button-edit_send');
  const sendButton =
    document.querySelector<HTMLButtonElement>('.button-message');
  const messageElement = document.querySelector(
    `[data-message-id="${messageId}"]`
  );
  if (!messageElement) return;

  const textElement = messageElement.querySelector('.message-text');
  if (textElement) {
    textElement.textContent = text;
  }

  if (editButton && sendButton) {
    editButton.style.display = 'none';
    sendButton.style.display = 'block';
  }
}
