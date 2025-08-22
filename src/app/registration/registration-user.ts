// import {
//   connectToServer,
//   type IBaseMessage,
//   type IFormValues,
//   type IUserLogin,
//   type RegistrationResponse,
//   createChatWindow,
//   clearList,
// } from '../index';

// export function createRegistrationMessage(
//   login: string,
//   password: string
// ): IUserLogin {
//   return {
//     id: `reg_${Date.now()}`,
//     type: 'USER_LOGIN',
//     payload: {
//       user: {
//         login,
//         password,
//       },
//     },
//   };
// }

// export function getFormValues(): IFormValues | undefined {
//   const loginInput = document.querySelector<HTMLInputElement>('#login');
//  const passwordInput = document.querySelector<HTMLInputElement>('#password');

//   if (!loginInput || !passwordInput) {
//     console.error('❌ Не найдены поля ввода логина или пароля');
//     return undefined;
//   }

//   const login = loginInput.value.trim();
//   const password = passwordInput.value.trim();

//   if (!login || !password) {
//     console.error('❌ Логин и пароль не могут быть пустыми');
//     return undefined;
//   }

//   return { login, password };
// }

// function isBaseMessage(data: unknown): data is IBaseMessage {
//   return (
//     typeof data === 'object' &&
//     data !== null &&
//     'id' in data &&
//     typeof (data as IBaseMessage).id === 'string' &&
//     'type' in data &&
//     typeof (data as IBaseMessage).type === 'string'
//   );
// }

// export function sendAndWaitResponse<TResponse extends IBaseMessage>(
//   socket: WebSocket,
//   message: unknown
// ): Promise<TResponse> {
//   // Проверяем, что сообщение имеет базовую структуру
//   if (!isBaseMessage(message)) {
//     return Promise.reject(new Error('❌ Неверный формат сообщения'));
//   }

//   const messageId = message.id;

//   return new Promise<TResponse>((resolve, reject) => {
//     const timeout = setTimeout(() => {
//       reject(new Error('❌ Тайм-аут ожидания ответа от сервера'));
//     }, 5000);

//     const messageHandler = (event: MessageEvent) => {
//       try {
//         const rawData = event.data;
//         if (typeof rawData !== 'string') {
//           throw new TypeError('❌ Ожидалась строка в ответе');
//         }

//         const parsedData = JSON.parse(rawData);

//         // Проверяем, что ответ имеет базовую структуру и совпадает по ID
//         if (isBaseMessage(parsedData) && parsedData.id === messageId) {
//           clearTimeout(timeout);
//           socket.removeEventListener('message', messageHandler);
//           resolve(parsedData as TResponse);
//         }
//       } catch (error) {
//         clearTimeout(timeout);
//         socket.removeEventListener('message', messageHandler);
//         reject(new Error(`❌ Ошибка обработки ответа сервера ${error}`));
//       }
//     };

//     socket.addEventListener('message', messageHandler);

//     // Отправляем сообщение
//     const messageString = JSON.stringify(message);
//     socket.send(messageString);
//     console.log('📤 Отправлен запрос:', message);
//   });
// }

// export function handleRegistrationResponse(
//   response: RegistrationResponse
// ): void {
//   if (response.type === 'USER_LOGIN' && response.payload.user.isLogined) {
//     console.log(
//       `✅ Пользователь ${
//         response.payload.user.login
//       } успешно зарегистрирован и вошел в систему!`
//     );
//     console.log('🎉 Данные пользователя:', response.payload.user);

//     // Дополнительные действия после успешной регистрации
//     // Например, перенаправление в чат
//     // window.location.href = '/chat.html';
//     clearList();
//     createChatWindow(response.payload.user.login);
//   } else if (response.type === 'ERROR') {
//     console.error(`❌ Ошибка регистрации: ${response.payload.error}`);

//     // Обработка конкретных ошибок
//     switch (response.payload.error) {
//     case 'HANDLER_USER_ALREADY_LOGGED_TEXT': {
//       console.error('Пользователь с таким логином уже авторизован');
//       break;
//     }
//     case 'HANDLER_PASSWORD_INVALID_TEXT': {
//       console.error('Неверный пароль');
//       break;
//     }
//     default: {
//       console.error('Неизвестная ошибка');
//     }
//     }
//   }
// }

// export async function enterChat(): Promise<void> {
//   try {
//     // 1. Получаем данные формы
//     const formValues: IFormValues | undefined = getFormValues();
//     if (!formValues) return;

//     // 2. Подключаемся к серверу
//     const socket: WebSocket = await connectToServer();

//     // 3. Создаем сообщение для регистрации
//     const message: IBaseMessage = createRegistrationMessage(
//       formValues.login,
//       formValues.password
//     );

//     // 4. Отправляем сообщение и ждем ответ
//     const response: RegistrationResponse =
//       await sendAndWaitResponse<RegistrationResponse>(socket, message);

//     // 5. Обрабатываем ответ сервера
//     handleRegistrationResponse(response);
//   } catch (error) {
//     console.error('❌ Ошибка при регистрации:', error);
//   }
// }

// export function setupRegistrationForm(): void {
//   const form = document.querySelector('.form');
//   if (!form) {
//     console.error('❌ Форма регистрации не найдена');
//     return;
//   }

//   form.addEventListener('submit', async event => {
//     event.preventDefault();
//     event.stopPropagation();

//     await enterChat();
//   });
// }
