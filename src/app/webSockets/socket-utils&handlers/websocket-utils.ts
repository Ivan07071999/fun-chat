export function isBaseMessage(data: unknown): data is IBaseMessage {
  return (
    typeof data === 'object' &&
    data !== null &&
    'id' in data &&
    typeof (data as IBaseMessage).id === 'string' &&
    'type' in data &&
    typeof (data as IBaseMessage).type === 'string'
  );
}

export function sendAndWaitResponse<TResponse extends IBaseMessage>(
  socket: WebSocket,
  message: unknown
): Promise<TResponse> {
  // Проверяем, что сообщение имеет базовую структуру
  if (!isBaseMessage(message)) {
    return Promise.reject(new Error('❌ Неверный формат сообщения'));
  }

  const messageId = message.id;

  return new Promise<TResponse>((resolve, reject) => {
    const timeout = setTimeout(() => {
      reject(new Error('❌ Тайм-аут ожидания ответа от сервера'));
    }, 5000);

    const messageHandler = (event: MessageEvent) => {
      try {
        const rawData = event.data;
        if (typeof rawData !== 'string') {
          throw new TypeError('❌ Ожидалась строка в ответе');
        }

        const parsedData = JSON.parse(rawData);

        // Проверяем, что ответ имеет базовую структуру и совпадает по ID
        if (isBaseMessage(parsedData) && parsedData.id === messageId) {
          clearTimeout(timeout);
          socket.removeEventListener('message', messageHandler);
          resolve(parsedData as TResponse);
        }
      } catch (error) {
        clearTimeout(timeout);
        socket.removeEventListener('message', messageHandler);
        reject(new Error(`❌ Ошибка обработки ответа сервера: ${error}`));
      }
    };

    socket.addEventListener('message', messageHandler);

    // Отправляем сообщение
    const messageString = JSON.stringify(message);
    socket.send(messageString);
    console.log('📤 Отправлен запрос:', message);
  });
}
