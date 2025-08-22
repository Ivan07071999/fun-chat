import { performGetActiveUsers, performLogin } from './api';
import { setupWebSocketHandlers } from './websocket-handlers';
import { connectToServer } from './websocket-utils';

export function initializeApp(): void {
  // Находим форму регистрации
  const form = document.querySelector('.form');
  if (!form) {
    console.error('❌ Форма регистрации не найдена');
    return;
  }

  // Добавляем обработчик отправки формы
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
      // Подключаемся к серверу
      const socket = await connectToServer();

      // Настраиваем обработчики событий
      setupWebSocketHandlers(socket);

      // Выполняем вход
      await performLogin(socket, login, password);

      // Запрашиваем активных пользователей
      await performGetActiveUsers(socket);
    } catch (error) {
      console.error('❌ Ошибка при инициализации приложения:', error);
    }
  });
}

// Запускаем приложение при загрузке DOM
document.addEventListener('DOMContentLoaded', initializeApp);
