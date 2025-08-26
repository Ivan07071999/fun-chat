import type { IBaseMessage,  } from '../../types';

export function isBaseMessage<TPayload>(
  data: unknown
): data is IBaseMessage<TPayload> {
  return (
    typeof data === 'object' &&
    data !== null &&
    'id' in data &&
    typeof (data as IBaseMessage<TPayload>).id === 'string' &&
    'type' in data &&
    typeof (data as IBaseMessage<TPayload>).type === 'string'
  );
}

interface UserLogin {
  id: string;
  type: string;
  payload: {
    user: {
      login: string;
      password: string;
    };
  };
}

export function createRegistrationMessage(
  login: string,
  password: string
): UserLogin {
  return {
    id: `reg_${Date.now()}`,
    type: 'USER_LOGIN',
    payload: {
      user: {
        login,
        password,
      },
    },
  };
}

export function sendAndWaitResponse<TResponse extends IBaseMessage<unknown>>(
  socket: WebSocket,
  message: unknown
): Promise<TResponse> {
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
