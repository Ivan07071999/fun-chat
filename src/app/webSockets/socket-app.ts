import {
  connectToServer,
  handlingErrors,
  loginUser,
  searchUser,
  sendAndWaitResponse,
  setCurrentUser,
  setupSearchHandlers,
  setupWebSocketMessageHandler,
  setWebSocket,
  socket,
  type IUser,
} from '../index';

export let searchHandlersInitialized: boolean = false;

export function afterLogin(): void {
  if (!searchHandlersInitialized) {
    setupSearchHandlers();
    searchHandlersInitialized = true;
  }

  searchUser();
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
      const request = loginUser(login, password);

      setCurrentUser(currentUserInstance);
      setWebSocket(socketInstance);
      sendAndWaitResponse(socketInstance, request);

      loginInput.value = '';
      passwordInput.value = '';
      loginInput.focus();
      console.log('✅ Инициализация завершенаааа');
    } catch (error) {
      console.error('❌ Ошибка при инициализации приложения:', error);
      const socketInstance =
         socket || (await connectToServer().catch(() => null));
      if (socketInstance) {
        handlingErrors(error.message);
      } else {
        // Если не удалось подключиться, показываем ошибку
        const loginErrorMessage =
           document.querySelector<HTMLDivElement>('.login-error');
        if (loginErrorMessage) {
          loginErrorMessage.textContent = `Ошибка подключения: ${error}`;
        }
      }
    }
  });
}
