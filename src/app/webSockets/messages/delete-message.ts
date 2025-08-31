import { currentUser, socket } from '../../index';

export async function deleteMessage(
  messageId: string | undefined
): Promise<void> {
  if (!socket || !currentUser) {
    return;
  }

  try {
    const request = {
      id: `msg_delete_${Date.now()}`,
      type: 'MSG_DELETE',
      payload: {
        message: {
          id: messageId,
        },
      },
    };

    socket.send(JSON.stringify(request));
  } catch (error) {
    throw new Error(`Error deleting message: ${error}`);
  }
}

export function removeMessageFromDOM(messageId: string): void {
  const messageElement
   = document.querySelector<HTMLElement>(`[data-message-id="${messageId}"]`);
  if (messageElement) {
    messageElement.style.transition = 'all 0.3s ease';
    messageElement.style.opacity = '0';
    messageElement.style.transform = 'translateX(20px)';

    setTimeout(() => {
      messageElement.remove();
    }, 300);
  }
}
