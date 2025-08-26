import {
  clearList,
  connectToServer,
  createChatWindow,
  getAllUsers,
  performLogin,
  renderUsersList,
  setCurrentUser,
  setupWebSocketMessageHandler,
  setWebSocket,
  type IUser,
} from '../index';

async function afterLogin(socket: WebSocket, currentUser: IUser) {
  try {
    // Получаем список всех пользователей
    const allUsers = await getAllUsers(socket);

    // Рендерим список пользователей с передачей текущего пользователя и сокета
    renderUsersList(allUsers, currentUser, socket);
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
      const socket = await connectToServer();

      console.log(await socket, 'Подключились к серверу');

      // Настраиваем обработчики событий
      setupWebSocketMessageHandler(socket);

      const currentUser: IUser = {
        login: login,
        isLogined: true,
      };

      setCurrentUser(currentUser);
      setWebSocket(socket);

      // Выполняем вход
      clearList();
      createChatWindow(login);
      await performLogin(socket, login, password);
      await afterLogin(socket, currentUser);
    } catch (error) {
      console.error('❌ Ошибка при инициализации приложения:', error);
    }
  });
}
