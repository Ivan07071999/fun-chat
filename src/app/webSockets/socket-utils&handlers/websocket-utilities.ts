import { handlingErrors, type IBaseMessage, type IErrorResponse } from '../../index';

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

export function sendAndWaitResponse<TResponse extends IBaseMessage<unknown>>(
  socket: WebSocket,
  message: unknown
): Promise<TResponse> {
  if (!isBaseMessage(message)) {
    return Promise.reject(new Error('Invalid message format'));
  }

  const messageId = message.id;

  return new Promise<TResponse>((resolve, reject) => {
    const timeout = setTimeout(() => {
      reject(new Error('Timeout waiting for response from server'));
    }, 5000);

    const messageHandler = (event: MessageEvent) => {
      try {
        const rawData = event.data;
        if (typeof rawData !== 'string') {
          throw new TypeError('Expected a string in response');
        }

        const parsedData = JSON.parse(rawData);

        if (isBaseMessage(parsedData) && parsedData.id === messageId) {
          clearTimeout(timeout);
          socket.removeEventListener('message', messageHandler);

          if (parsedData.type === 'ERROR') {
            const errorMessage = parsedData as IErrorResponse;
            handlingErrors(errorMessage.payload.error);
            reject(new Error(errorMessage.payload.error));
          } else {
            resolve(parsedData as TResponse);
          }
        }
      } catch (error) {
        clearTimeout(timeout);
        socket.removeEventListener('message', messageHandler);
        reject(new Error(`Error processing server response: ${error}`));
      }
    };

    socket.addEventListener('message', messageHandler);

    const messageString = JSON.stringify(message);
    socket.send(messageString);
  });
}
