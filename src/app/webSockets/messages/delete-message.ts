import { currentUser, sentMessagesMap, socket } from '../../index';

export async function deleteMessage(
  messageId: string | undefined
): Promise<void> {
  if (!socket || !currentUser) {
    console.error('❌ Нет активного соединения или пользователя');
    return;
  }

  console.log(messageId, 'Удаляемое сообщение с сервера');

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

    // Удаляем сообщение из DOM сразу (оптимистичное удаление)
    // removeMessageFromDOM(messageId);
    console.log(request.payload.message.id, 'Message out ID');
    console.log(request.id, 'Request out ID');
    // Отправляем запрос на сервер
    socket.send(JSON.stringify(request));
    console.log(`✅ Запрос на удаление сообщения отправлен`);
  } catch (error) {
    console.error('❌ Ошибка при удалении сообщения:', error);
    alert(`Ошибка удаления: ${error.message}`);
  }
}

export function removeMessageFromDOM(messageId: string): void {
  const messageElement = document.querySelector(
    `[data-message-id="${messageId}"]`
  ) as HTMLElement;
  console.log(messageId, 'message in ID');
  console.log(messageElement);
  if (messageElement) {
    // Добавляем анимацию удаления
    messageElement.style.transition = 'all 0.3s ease';
    messageElement.style.opacity = '0';
    messageElement.style.transform = 'translateX(20px)';

    // Удаляем элемент после анимации
    setTimeout(() => {
      messageElement.remove();
    }, 300);
  }
}
