export function handlingErrors(
  payload: string
): void {
  const loginErrorMessage = document.querySelector('.login-error')!;
  const passwordErrorMessage = document.querySelector('.password-error')!;
  loginErrorMessage.textContent = '';
  passwordErrorMessage.textContent = '';
  // Обработка конкретных ошибок
  switch (payload) {
  case 'a user with this login is already authorized': {
    console.error('Пользователь с таким логином уже авторизован');
    loginErrorMessage.textContent = payload;
    break;
  }
  case 'another user is already authorized in this connection': {
    console.error('Другой пользователь уже авторизован в этом соединении');
    loginErrorMessage.textContent = payload;
    break;
  }
  case 'incorrect password': {
    console.error('Неверный пароль');
    passwordErrorMessage.textContent = payload;
    break;
  }
  case 'there is no user with this login': {
    console.error('Пользователь с указанным логином не существует');
    loginErrorMessage.textContent = payload;
    break;
  }
  case 'the user was not authorized': {
    console.error('Пользователь с указанным логином не авторизован');
    loginErrorMessage.textContent = payload;
    break;
  }
  default: {
    console.error('Неизвестная ошибка аутентификации');
    loginErrorMessage.textContent = payload;
  }
  }
  return;
}
