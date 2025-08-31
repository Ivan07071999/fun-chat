import  { socket, type IMessage, } from '../../index';

export function readMessageRequest(messageId: string): void {
  try {
    if (!socket || socket.readyState !== WebSocket.OPEN) {
      throw new Error('WebSocket соединение не установлено или не активно');
    }

    // Проверяем валидность ID сообщения
    if (!messageId || typeof messageId !== 'string' ||
       messageId.trim() === '') {
      throw new Error('Невалидный ID сообщения');
    }

    // Генерируем уникальный ID запроса
    const requestId =
     `msg_read_${Date.now()}_${Math.random().toString(36).slice(2, 11)}`;

    // Формируем запрос в соответствии со спецификацией
    const request = {
      id: requestId,
      type: 'MSG_READ',
      payload: {
        message: {
          id: messageId.trim(),
        },
      },
    };

    console.log('📤 Отправка уведомления о прочтении:', request);

    // Отправляем запрос на сервер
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
      console.error('Ошибка при отправке уведомления о прочтении:', error);
      throw new Error(`Error sending request: ${error}`);
    }
  }
}
