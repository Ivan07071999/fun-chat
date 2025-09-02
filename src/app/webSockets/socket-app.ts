import {
  connectToServer,
  loginUser,
  searchUser,
  sendAndWaitResponse,
  setCurrentUser,
  setupSearchHandlers,
  setupWebSocketMessageHandler,
  setWebSocket,
  type IUser,
} from '../index';

export let searchHandlersInitialized: boolean = false;

export async function afterLogin(
// socket: WebSocket,
// currentUser: IUser
): Promise<void> {
  try {
    // Получаем список всех пользователей
    // const allUsers = await getAllUsers(socket);
    // Рендерим список пользователей с передачей текущего пользователя и сокета
    // renderUsersList(allUsers, currentUser, socket);

    if (!searchHandlersInitialized) {
      setupSearchHandlers();
      searchHandlersInitialized = true;
    }

    searchUser();
  } catch (error) {
    console.error('❌ Ошибка при загрузке списка пользователей:', error);
  }
}

export function initializeApp(): void {
  const form = document.querySelector('.form');
  if (!form) {
    console.error('❌ Форма регистрации не найдена');
    return;
  }

  // Добавляем обработчик для кнопки выхода

  form.addEventListener('submit', async event => {
    event.preventDefault();
    event.stopPropagation();

    const loginInput = document.querySelector<HTMLInputElement>('#login');
    const passwordInput = document.querySelector<HTMLInputElement>('#password');

    if (!loginInput || !passwordInput) {
      console.error('❌ Поля ввода не найдены');
      return;
    }

    const login = loginInput.value.trim();
    const password = passwordInput.value.trim();

    if (!login || !password) {
      console.error('❌ Логин и пароль не могут быть пустыми');
      return;
    }

    try {
      console.log('🔄 Подключение к серверу...');
      const socketInstance = await connectToServer();
      console.log('✅ Подключились к серверу');

      // Настраиваем обработчики событий ДО входа в систему
      console.log('🔧 Настройка обработчиков WebSocket...');
      setupWebSocketMessageHandler(socketInstance);

      const currentUserInstance: IUser = {
        login,
        password,
        isLogined: true,
      };

      setCurrentUser(currentUserInstance);
      setWebSocket(socketInstance);
      const response = loginUser(login, password);
      sendAndWaitResponse(socketInstance, response);

      loginInput.value = '';
      passwordInput.value = '';
      loginInput.focus();
      console.log('✅ Инициализация завершенаааа');
    } catch (error) {
      console.error('❌ Ошибка при инициализации приложения:', error);
      throw new Error(`Error initializing application: ${error}`);
    }
  });
}

// export function initializeApp(): void {
//   const form = document.querySelector('.form');
//   if (!form) {
//     console.error('❌ Форма регистрации не найдена');
//     return;
//   }

//   // Добавляем обработчик для кнопки выхода

//   form.addEventListener('submit', async event => {
//     event.preventDefault();
//     event.stopPropagation();

//     const loginInput = document.querySelector<HTMLInputElement>('#login');
//     const passwordInput =
//  document.querySelector<HTMLInputElement>('#password');

//     if (!loginInput || !passwordInput) {
//       console.error('❌ Поля ввода не найдены');
//       return;
//     }

//     const login = loginInput.value.trim();
//     const password = passwordInput.value.trim();

//     if (!login || !password) {
//       console.error('❌ Логин и пароль не могут быть пустыми');
//       return;
//     }

//     try {
//       console.log('🔄 Подключение к серверу...');
//       const socketInstance = await connectToServer();
//       console.log('✅ Подключились к серверу');

//       // Настраиваем обработчики событий ДО входа в систему
//       console.log('🔧 Настройка обработчиков WebSocket...');
//       setupWebSocketMessageHandler(socketInstance);

//       const currentUserInstance: IUser = {
//         login,
//         password,
//         isLogined: true,
//       };

//       setCurrentUser(currentUserInstance);
//       setWebSocket(socketInstance);

//       const loginSuccess =
//  await performLogin(socketInstance, login, password);

//       // Только при успешном входе продолжаем выполнение
//       if (loginSuccess) {
//         console.log('✅ Вход выполнен успешно, инициализация чата...');

//         await afterLogin(/* socketInstance, currentUserInstance */);
//         console.log('✅ Инициализация завершена');
//       } else {
//         console.log('❌ Вход в систему не выполнен');

//         // Сбрасываем состояние при неудачном входе
//         setCurrentUser(null);
//         setWebSocket(null);

//         // Очищаем поля формы
//         loginInput.value = '';
//         passwordInput.value = '';

//         // Фокус на поле логина для повторной попытки
//         loginInput.focus();
//       }
//       console.log('✅ Инициализация завершенаааа');
//     } catch (error) {
//       console.error('❌ Ошибка при инициализации приложения:', error);
//       // reconnect();
//     }
//   });
// }
