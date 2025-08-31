import  { socket, type IMessage, } from '../../index';

export function readMessageRequest(messageId: string): void {
  try {
    if (!socket || socket.readyState !== WebSocket.OPEN) {
      throw new Error('WebSocket inactive');
    }

    if (!messageId || typeof messageId !== 'string' ||
       messageId.trim() === '') {
      throw new Error('Invalid message ID');
    }

    const requestId =
     `msg_read_${Date.now()}_${Math.random().toString(36).slice(2, 11)}`;

    const request = {
      id: requestId,
      type: 'MSG_READ',
      payload: {
        message: {
          id: messageId.trim(),
        },
      },
    };

    console.log(' Отправка уведомления о прочтении:', request);

    socket.send(JSON.stringify(request));
  } catch(error) {
    throw new Error(`Error sending request: ${error}`);
  }
}

export async function readAllUnreadMessages(
  unreadMessages: IMessage[]
): Promise<void> {
  for (const messageElement of unreadMessages) {
    try {
      await readMessageRequest(messageElement.id);
    } catch (error) {
      throw new Error(`Error sending request: ${error}`);
    }
  }
}
