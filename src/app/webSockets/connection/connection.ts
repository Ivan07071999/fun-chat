export function connectToServer(): Promise<WebSocket> {
  return new Promise((resolve, reject) => {
    const webSockets = new WebSocket('ws://localhost:4000');

    console.log(
      '🔄 Начальное состояние:', webSockets.readyState); // 0 = CONNECTING

    webSockets.addEventListener('open', () => {
      console.log('✅ Соединение установлено');
      console.log(
        '📡 Состояние после открытия:', webSockets.readyState); // 1 = OPEN
      resolve(webSockets);
    });

    webSockets.addEventListener('error', error => {
      console.error('❌ Ошибка WebSocket:', error);
      reject(error);
    });

    webSockets.addEventListener('close', event => {
      if (event.wasClean) {
        console.log(
          `🔌 Соединение закрыто чисто, код=${
            event.code
          } причина=${event.reason}`
        );
      } else {
        console.warn('⚠️ Соединение оборвалось');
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
