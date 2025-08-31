import { afterLogin, currentUser, setupWebSocketMessageHandler, setWebSocket } from '../../index';

export function connectToServer(): Promise<WebSocket> {
  return new Promise((resolve, reject) => {
    const webSockets = new WebSocket('ws://localhost:4000');

    const connectionTimeout = setTimeout(() => {
      if (webSockets.readyState !== WebSocket.OPEN) {
        webSockets.close();
        reject(new Error('Connection timeout'));
      }
    }, 5000);

    console.log(
      '🔄 Начальное состояние:', webSockets.readyState); // 0 = CONNECTING

    webSockets.addEventListener('open', () => {
      clearTimeout(connectionTimeout);
      console.log('✅ Соединение установлено');
      console.log(
        '📡 Состояние после открытия:', webSockets.readyState); // 1 = OPEN
      resolve(webSockets);
    });

    webSockets.addEventListener('error', error => {
      clearTimeout(connectionTimeout);
      console.error('❌ Ошибка WebSocket:', error);
      reject(error);
    });

    webSockets.addEventListener('close', event => {
      clearTimeout(connectionTimeout);
      if (event.wasClean) {
        console.log(
          `🔌 Соединение закрыто чисто, код=${
            event.code
          } причина=${event.reason}`
        );
      } else {
        console.warn('⚠️ Соединение оборвалось');
        if (event.code !== 1000) {
          // 1000 - нормальное закрытие
          reconnect();
        }
      }
      console.log(
        '📴 Состояние после закрытия:', webSockets.readyState); // 3 = CLOSED
    });

    webSockets.addEventListener('message', event => {
      const dataString = event.data.toString();
      console.log('📨 Получено сообщение:', JSON.parse(dataString));
    });
  });
}

export function reconnect(): void {
  console.log('🔄 Попытка переподключения...');
  connectToServer()
    .then(socket => {
      setWebSocket(socket);
      setupWebSocketMessageHandler(socket);
      // Восстановление состояния приложения
      if (currentUser) {
        afterLogin(socket, currentUser);
      }
    })
    .catch(error => {
      console.error('❌ Ошибка переподключения:', error);
      // Повторная попытка через 5 секунд
      setTimeout(reconnect, 5000);
    });
}
