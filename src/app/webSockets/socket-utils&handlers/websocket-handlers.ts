import { handleServerNotification, type ServerNotification } from '../../index';

export function setupWebSocketHandlers(socket: WebSocket): void {
  // Обработка входящих сообщений от сервера
  socket.addEventListener('message', event => {
    try {
      const data = JSON.parse(event.data);
      handleServerNotification(data as ServerNotification);
    } catch (error) {
      console.error('❌ Ошибка при обработке сообщения от сервера:', error);
    }
  });

  // Обработка закрытия соединения
  socket.addEventListener('close', event => {
    if (event.wasClean) {
      console.log(
        `🔌 Соединение закрыто чисто, код=${event.code} причина=${event.reason}`
      );
    } else {
      console.warn('⚠️ Соединение оборвалось');
    }

    showNotification('Соединение с сервером разорвано');
  });

  // Обработка ошибок
  socket.addEventListener('error', error => {
    console.error('❌ Ошибка WebSocket:', error);
    showNotification('Ошибка соединения с сервером');
  });
}

function showNotification(message: string): void {
  console.log(`🔔 ${message}`);

  // Использование Notification API если доступно
  if ('Notification' in window && Notification.permission === 'granted') {
    new Notification('Уведомление чата', {
      body: message,
      icon: '/path/to/icon.png',
    });
  }
}
